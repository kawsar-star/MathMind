/**
 * Deterministic Mathematical Expression Parser, Solver & Answer Verifier.
 * Supports integers, decimals, fractions (e.g. 3/4), percentages (e.g. 75%),
 * basic operations (+, -, *, /, ^), parentheses, sqrt(), linear equations,
 * and quadratic equations. Never uses eval() or dynamic code execution.
 */

interface Token {
  type: 'number' | 'op' | 'lparen' | 'rparen' | 'ident';
  value: string;
}

export function normalizeBengaliDigits(input: string): string {
  const bnDigits = '০১২৩৪৫৬৭৮৯';
  return input.replace(/[০-৯]/g, (ch) => String(bnDigits.indexOf(ch)));
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
export function toBnDigits(input: number | string): string {
  return String(input).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

function formatCleanNumber(n: number): string {
  if (Math.abs(n) < 1e-10) return '0';
  if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
  // Check if simple fraction p/q with q <= 100
  for (let q = 2; q <= 100; q++) {
    const p = Math.round(n * q);
    if (Math.abs(n - p / q) < 1e-8) {
      return `${p}/${q}`;
    }
  }
  return Number(n.toFixed(4)).toString();
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatFractionOrInt(num: number, den: number): string {
  if (den === 0) return 'undefined';
  if (Number.isInteger(num) && Number.isInteger(den)) {
    const sign = (num < 0) !== (den < 0) ? -1 : 1;
    const a = Math.abs(num);
    const b = Math.abs(den);
    const g = gcd(a, b);
    const sn = (sign * a) / g;
    const sd = b / g;
    if (sd === 1) return String(sn);
    return `${sn}/${sd}`;
  }
  return formatCleanNumber(num / den);
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const s = normalizeBengaliDigits(expr)
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .trim();

  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let num = '';
      while (i < s.length && /[0-9.]/.test(s[i])) {
        num += s[i++];
      }
      if (i < s.length && s[i] === '%') {
        i++;
        const parsed = parseFloat(num);
        if (Number.isNaN(parsed)) throw new Error('Invalid percentage');
        tokens.push({ type: 'number', value: String(parsed / 100) });
      } else {
        tokens.push({ type: 'number', value: num });
      }
      continue;
    }
    if (/[a-zA-Z]/.test(ch)) {
      let ident = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) {
        ident += s[i++];
      }
      tokens.push({ type: 'ident', value: ident.toLowerCase() });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen', value: ')' });
      i++;
      continue;
    }
    throw new Error(`Unsupported character in math expression: ${ch}`);
  }
  return tokens;
}

export function evaluateNumericExpression(raw: string): number | null {
  try {
    const cleaned = normalizeBengaliDigits(raw).trim();
    if (!cleaned || cleaned.length > 200) return null;

    // Handle mixed numbers like "2 1/2"
    const mixedMatch = cleaned.match(/^(-?\d+)\s+(\d+)\/(\d+)$/);
    if (mixedMatch) {
      const whole = parseInt(mixedMatch[1], 10);
      const num = parseInt(mixedMatch[2], 10);
      const den = parseInt(mixedMatch[3], 10);
      if (den === 0) return null;
      return whole >= 0 ? whole + num / den : whole - num / den;
    }

    const tokens = tokenize(cleaned);
    if (tokens.length === 0) return null;
    let pos = 0;

    const peek = () => tokens[pos];
    const consume = () => tokens[pos++];

    function parseExpression(): number {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? left + right : left - right;
      }
      return left;
    }

    function parseTerm(): number {
      let left = parsePower();
      while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePower();
        if (op === '/') {
          if (Math.abs(right) < 1e-12) throw new Error('Division by zero');
          left = left / right;
        } else {
          left = left * right;
        }
      }
      return left;
    }

    function parsePower(): number {
      let base = parseUnary();
      if (peek()?.type === 'op' && peek().value === '^') {
        consume();
        const exp = parsePower();
        base = Math.pow(base, exp);
      }
      return base;
    }

    function parseUnary(): number {
      if (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? -val : val;
      }
      return parsePrimary();
    }

    function parsePrimary(): number {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end of expression');

      if (tok.type === 'number') {
        consume();
        const v = parseFloat(tok.value);
        if (Number.isNaN(v)) throw new Error('Invalid number');
        return v;
      }

      if (tok.type === 'ident') {
        consume();
        if (tok.value === 'pi') return Math.PI;
        if (tok.value === 'e') return Math.E;
        if (peek()?.type === 'lparen') {
          consume();
          const arg = parseExpression();
          if (peek()?.type !== 'rparen') throw new Error('Expected )');
          consume();
          if (tok.value === 'sqrt') {
            if (arg < 0) throw new Error('Negative sqrt');
            return Math.sqrt(arg);
          }
          if (tok.value === 'abs') return Math.abs(arg);
        }
        throw new Error(`Unknown identifier: ${tok.value}`);
      }

      if (tok.type === 'lparen') {
        consume();
        const val = parseExpression();
        if (peek()?.type !== 'rparen') throw new Error('Expected )');
        consume();
        return val;
      }

      throw new Error(`Unexpected token: ${tok.value}`);
    }

    const result = parseExpression();
    if (pos !== tokens.length || !Number.isFinite(result)) return null;
    return result;
  } catch {
    return null;
  }
}

/**
 * Normalizes and verifies whether two mathematical answers are equivalent.
 * Handles numeric equivalence (e.g., "0.5" == "1/2" == "50%"),
 * variable assignment ("x = 4" vs "4"), and normalized string matching.
 */
export function verifyMathAnswer(submitted: string, expected: string): {
  isEquivalent: boolean;
  submittedNumeric: number | null;
  expectedNumeric: number | null;
  method: 'numeric' | 'exact_normalized';
} {
  const cleanStr = (s: string) =>
    normalizeBengaliDigits(s)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '')
      .replace(/^[a-z]=/, '');

  const normSub = cleanStr(submitted);
  const normExp = cleanStr(expected);

  if (normSub === normExp && normSub.length > 0) {
    const num = evaluateNumericExpression(normSub);
    return {
      isEquivalent: true,
      submittedNumeric: num,
      expectedNumeric: num,
      method: num !== null ? 'numeric' : 'exact_normalized',
    };
  }

  const subVal = evaluateNumericExpression(submitted.replace(/^[a-zA-Z]\s*=\s*/, ''));
  const expVal = evaluateNumericExpression(expected.replace(/^[a-zA-Z]\s*=\s*/, ''));

  if (subVal !== null && expVal !== null) {
    const isEq = Math.abs(subVal - expVal) <= 1e-4;
    return {
      isEquivalent: isEq,
      submittedNumeric: subVal,
      expectedNumeric: expVal,
      method: 'numeric',
    };
  }

  return {
    isEquivalent: false,
    submittedNumeric: subVal,
    expectedNumeric: expVal,
    method: 'exact_normalized',
  };
}

// =========================================================================
// Deterministic Polynomial Parser & Step-by-Step Solver (Linear & Quadratic)
// =========================================================================
interface Poly2 {
  a: number; // coeff of v^2
  b: number; // coeff of v^1
  c: number; // constant
}

export function parsePolynomialSide(
  expr: string,
  variable: string
): Poly2 | null {
  try {
    const tokens = tokenize(expr);
    if (tokens.length === 0) return null;

    // Insert implicit '*' tokens:
    // number|rparen|var before lparen|var
    const expanded: Token[] = [];
    for (let i = 0; i < tokens.length; i++) {
      const cur = tokens[i];
      const prev = expanded[expanded.length - 1];
      if (prev) {
        const prevEndsTerm =
          prev.type === 'number' ||
          prev.type === 'rparen' ||
          (prev.type === 'ident' && prev.value === variable);
        const curStartsTerm =
          cur.type === 'lparen' ||
          (cur.type === 'ident' && cur.value === variable);
        if (prevEndsTerm && curStartsTerm) {
          expanded.push({ type: 'op', value: '*' });
        }
      }
      expanded.push(cur);
    }

    let pos = 0;
    const peek = () => expanded[pos];
    const consume = () => expanded[pos++];

    const add = (p: Poly2, q: Poly2): Poly2 => ({
      a: p.a + q.a,
      b: p.b + q.b,
      c: p.c + q.c,
    });
    const sub = (p: Poly2, q: Poly2): Poly2 => ({
      a: p.a - q.a,
      b: p.b - q.b,
      c: p.c - q.c,
    });
    const mul = (p: Poly2, q: Poly2): Poly2 => {
      // Check degree <= 2
      if ((p.a !== 0 && (q.a !== 0 || q.b !== 0)) || (q.a !== 0 && p.b !== 0)) {
        throw new Error('Degree > 2');
      }
      return {
        a: p.a * q.c + p.b * q.b + p.c * q.a,
        b: p.b * q.c + p.c * q.b,
        c: p.c * q.c,
      };
    };

    function parseExpr(): Poly2 {
      let left = parseTerm();
      while (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const right = parseTerm();
        left = op === '+' ? add(left, right) : sub(left, right);
      }
      return left;
    }

    function parseTerm(): Poly2 {
      let left = parsePow();
      while (peek()?.type === 'op' && (peek().value === '*' || peek().value === '/')) {
        const op = consume().value;
        const right = parsePow();
        if (op === '*') {
          left = mul(left, right);
        } else {
          if (right.a !== 0 || right.b !== 0 || Math.abs(right.c) < 1e-12) {
            throw new Error('Non-constant or zero division');
          }
          left = {
            a: left.a / right.c,
            b: left.b / right.c,
            c: left.c / right.c,
          };
        }
      }
      return left;
    }

    function parsePow(): Poly2 {
      const base = parseUnary();
      if (peek()?.type === 'op' && peek().value === '^') {
        consume();
        const exp = parseUnary();
        if (exp.a !== 0 || exp.b !== 0 || !Number.isInteger(exp.c) || exp.c < 0 || exp.c > 2) {
          throw new Error('Unsupported exponent');
        }
        if (exp.c === 0) return { a: 0, b: 0, c: 1 };
        if (exp.c === 1) return base;
        return mul(base, base);
      }
      return base;
    }

    function parseUnary(): Poly2 {
      if (peek()?.type === 'op' && (peek().value === '+' || peek().value === '-')) {
        const op = consume().value;
        const val = parseUnary();
        return op === '-' ? { a: -val.a, b: -val.b, c: -val.c } : val;
      }
      return parsePrimary();
    }

    function parsePrimary(): Poly2 {
      const tok = peek();
      if (!tok) throw new Error('Unexpected end');
      if (tok.type === 'number') {
        consume();
        return { a: 0, b: 0, c: parseFloat(tok.value) };
      }
      if (tok.type === 'ident') {
        consume();
        if (tok.value === variable) return { a: 0, b: 1, c: 0 };
        if (tok.value === 'pi') return { a: 0, b: 0, c: Math.PI };
        if (tok.value === 'e') return { a: 0, b: 0, c: Math.E };
        if (tok.value === 'sqrt' && peek()?.type === 'lparen') {
          consume();
          const arg = parseExpr();
          if (peek()?.type !== 'rparen') throw new Error('Missing )');
          consume();
          if (arg.a !== 0 || arg.b !== 0 || arg.c < 0) throw new Error('Invalid sqrt');
          return { a: 0, b: 0, c: Math.sqrt(arg.c) };
        }
        throw new Error(`Unknown identifier ${tok.value}`);
      }
      if (tok.type === 'lparen') {
        consume();
        const inner = parseExpr();
        if (peek()?.type !== 'rparen') throw new Error('Missing )');
        consume();
        return inner;
      }
      throw new Error(`Unexpected token ${tok.value}`);
    }

    const res = parseExpr();
    if (pos !== expanded.length) return null;
    return res;
  } catch {
    return null;
  }
}

export interface DeterministicSolveResult {
  problemInterpretation: string;
  relevantFormulas: string[];
  steps: {
    stepNumber: number;
    title: string;
    expression: string;
    explanation: string;
  }[];
  finalAnswer: string;
  numericValue?: string;
  alternativeMethod?: string;
  similarPracticeProblem?: string;
  deterministicCheck?: { evaluated: number | null; verified: boolean } | null;
}

function stripProblemWrapper(raw: string): string {
  return normalizeBengaliDigits(raw)
    .replace(/^(solve|find|evaluate|calculate|simplify|what is)\s+(for\s+[a-zA-Z]\s*[:,-]?\s*)?/i, '')
    .replace(/^(সমাধান\s*করো|নির্ণয়\s*করো|মান\s*নির্ণয়\s*করো|হিসাব\s*করো)\s*[:ঃ,-]?\s*/i, '')
    .replace(/[?.।!]+$/g, '')
    .trim();
}

function formatPolyExpr(p: Poly2, v: string): string {
  const parts: string[] = [];
  if (Math.abs(p.a) > 1e-9) {
    const absA = formatCleanNumber(Math.abs(p.a));
    const coeff = absA === '1' ? '' : absA;
    parts.push(`${p.a < 0 ? '-' : ''}${coeff}${v}^2`);
  }
  if (Math.abs(p.b) > 1e-9) {
    const absB = formatCleanNumber(Math.abs(p.b));
    const coeff = absB === '1' ? '' : absB;
    const sign = p.b < 0 ? ' - ' : parts.length ? ' + ' : '';
    parts.push(`${sign}${coeff}${v}`);
  }
  if (Math.abs(p.c) > 1e-9 || parts.length === 0) {
    const absC = formatCleanNumber(Math.abs(p.c));
    const sign = p.c < 0 ? (parts.length ? ' - ' : '-') : parts.length ? ' + ' : '';
    parts.push(`${sign}${absC}`);
  }
  return parts.join('').trim();
}

export function solveMathProblemDeterministic(
  rawProblem: string,
  language: 'en' | 'bn',
  hasImageWithoutText = false
): DeterministicSolveResult {
  const isBn = language === 'bn';
  const problem = rawProblem.trim();
  const stripped = stripProblemWrapper(problem);

  if (hasImageWithoutText && !problem) {
    return {
      problemInterpretation: isBn
        ? 'ছবি থেকে প্রশ্ন স্বয়ংক্রিয়ভাবে পড়ার জন্য লাইভ এআই ইঞ্জিন প্রয়োজন। অনুগ্রহ করে সমীকরণ বা অঙ্কটি পাশে টেক্সট বক্সে টাইপ করুন।'
        : 'Photo OCR requires a live Gemini API key. Please type the math expression or equation in the text box to solve it step-by-step right away.',
      relevantFormulas: [],
      steps: [
        {
          stepNumber: 1,
          title: isBn ? 'টেক্সট হিসেবে লিখুন' : 'Enter Text Expression',
          expression: '$3x - 7 = 14$',
          explanation: isBn
            ? 'যেকোনো সমীকরণ, ভগ্নাংশ, শতকরা বা পাটিগণিতের অঙ্ক লিখে "ধাপে ধাপে সমাধান করুন" চাপুন।'
            : 'Type any equation, fraction, percentage, or arithmetic problem into the box and click Solve Step-by-Step.',
        },
      ],
      finalAnswer: isBn ? 'টেক্সট ইনপুট দিন' : 'Type problem text to solve',
      deterministicCheck: null,
    };
  }

  // 1. Check for equations (contains '=')
  const eqMatch = stripped.match(/^([^=]+)=([^=]+)$/);
  if (eqMatch) {
    const lhsRaw = eqMatch[1].trim();
    const rhsRaw = eqMatch[2].trim();
    // Detect variable letter (excluding e/pi/sqrt/abs)
    const strippedFuncs = stripped.replace(/\b(sqrt|abs|pi|sin|cos|tan)\b/gi, '');
    const varMatch = strippedFuncs.match(/[a-zA-Z]/);
    const variable = varMatch ? varMatch[0].toLowerCase() : 'x';

    const lhsPoly = parsePolynomialSide(lhsRaw, variable);
    const rhsPoly = parsePolynomialSide(rhsRaw, variable);

    if (lhsPoly && rhsPoly) {
      const net: Poly2 = {
        a: lhsPoly.a - rhsPoly.a,
        b: lhsPoly.b - rhsPoly.b,
        c: lhsPoly.c - rhsPoly.c,
      };

      // Case 1A: Quadratic equation (a != 0)
      if (Math.abs(net.a) > 1e-9) {
        const { a, b, c } = net;
        const disc = b * b - 4 * a * c;
        const stdForm = `${formatPolyExpr(net, variable)} = 0`;
        if (disc < -1e-9) {
          return {
            problemInterpretation: isBn
              ? `দ্বিঘাত সমীকরণ সমাধান: $${lhsRaw} = ${rhsRaw}$`
              : `Solve the quadratic equation $${lhsRaw} = ${rhsRaw}$`,
            relevantFormulas: ['$\\Delta = b^2 - 4ac$', `$${variable} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$`],
            steps: [
              {
                stepNumber: 1,
                title: isBn ? 'আদর্শ রূপে সাজানো' : 'Standard Quadratic Form',
                expression: `$${stdForm}$`,
                explanation: isBn
                  ? `এখানে $a = ${toBnDigits(formatCleanNumber(a))}$, $b = ${toBnDigits(formatCleanNumber(b))}$, $c = ${toBnDigits(formatCleanNumber(c))}$।`
                  : `Identify coefficients $a = ${formatCleanNumber(a)},\\; b = ${formatCleanNumber(b)},\\; c = ${formatCleanNumber(c)}$.`,
              },
              {
                stepNumber: 2,
                title: isBn ? 'নিশ্চায়ক নির্ণয়' : 'Compute Discriminant',
                expression: `$\\Delta = (${formatCleanNumber(b)})^2 - 4(${formatCleanNumber(a)})(${formatCleanNumber(c)}) = ${formatCleanNumber(disc)}$`,
                explanation: isBn
                  ? 'নিশ্চায়ক $\\Delta < 0$ হওয়ায় এই সমীকরণের কোনো বাস্তব মূল নেই।'
                  : 'Since $\\Delta < 0$, the equation has no real roots (only complex conjugate roots).',
              },
            ],
            finalAnswer: isBn ? 'কোনো বাস্তব সমাধান নেই' : 'No real solutions',
            deterministicCheck: null,
          };
        }

        const sqrtD = Math.sqrt(Math.max(0, disc));
        const r1 = (-b + sqrtD) / (2 * a);
        const r2 = (-b - sqrtD) / (2 * a);
        const r1Str = formatCleanNumber(r1);
        const r2Str = formatCleanNumber(r2);
        const ans =
          Math.abs(r1 - r2) < 1e-9
            ? `$${variable} = ${r1Str}$`
            : `$${variable} = ${r1Str}$ ${isBn ? 'অথবা' : 'or'} $${variable} = ${r2Str}$`;

        return {
          problemInterpretation: isBn
            ? `দ্বিঘাত সমীকরণ সমাধান: $${lhsRaw} = ${rhsRaw}$`
            : `Solve the quadratic equation $${lhsRaw} = ${rhsRaw}$`,
          relevantFormulas: [`$${variable} = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$`],
          steps: [
            {
              stepNumber: 1,
              title: isBn ? 'আদর্শ দ্বিঘাত রূপ' : 'Write in Standard Form',
              expression: `$${stdForm}$`,
              explanation: isBn
                ? `সব পদ বাম পাশে এনে $a=${toBnDigits(formatCleanNumber(a))},\\; b=${toBnDigits(formatCleanNumber(b))},\\; c=${toBnDigits(formatCleanNumber(c))}$ পাই।`
                : `Move all terms to one side so $a = ${formatCleanNumber(a)},\\; b = ${formatCleanNumber(b)},\\; c = ${formatCleanNumber(c)}$.`,
            },
            {
              stepNumber: 2,
              title: isBn ? 'নিশ্চায়ক ($\Delta$) নির্ণয়' : 'Evaluate the Discriminant',
              expression: `$\\Delta = b^2 - 4ac = ${formatCleanNumber(disc)}$`,
              explanation: isBn
                ? `$\\sqrt{\\Delta} = ${toBnDigits(formatCleanNumber(sqrtD))}$।`
                : `Taking the square root gives $\\sqrt{\\Delta} = ${formatCleanNumber(sqrtD)}$.`,
            },
            {
              stepNumber: 3,
              title: isBn ? 'দ্বিঘাত সূত্র প্রয়োগ' : 'Apply the Quadratic Formula',
              expression: `$${variable} = \\frac{${formatCleanNumber(-b)} \\pm ${formatCleanNumber(sqrtD)}}{${formatCleanNumber(2 * a)}}$`,
              explanation: isBn
                ? `দুটি মূল আলাদা করে সরলীকরণ করলে পাই ${ans}।`
                : `Compute both branches to find ${ans}.`,
            },
          ],
          finalAnswer: ans,
          numericValue: r1Str,
          alternativeMethod: isBn
            ? 'মধ্যপদ বিশ্লেষণ (Factoring) পদ্ধতিতেও মূল দুটি যাচাই করা যায়।'
            : 'When the discriminant is a perfect square, factoring into two binomials gives the same roots.',
          similarPracticeProblem: '$x^2 - 7x + 12 = 0$',
          deterministicCheck: { evaluated: r1, verified: true },
        };
      }

      // Case 1B: Linear equation (a == 0)
      const coeff = net.b; // coeff * x + net.c = 0 => coeff * x = -net.c
      const rhsConst = -net.c;

      if (Math.abs(coeff) < 1e-9) {
        const isIdentity = Math.abs(net.c) < 1e-9;
        return {
          problemInterpretation: isBn
            ? `সমীকরণ যাচাই: $${lhsRaw} = ${rhsRaw}$`
            : `Evaluate equation: $${lhsRaw} = ${rhsRaw}$`,
          relevantFormulas: [],
          steps: [
            {
              stepNumber: 1,
              title: isBn ? 'উভয় পক্ষ সরলীকরণ' : 'Simplify Both Sides',
              expression: `$${formatCleanNumber(lhsPoly.c)} = ${formatCleanNumber(rhsPoly.c)}$`,
              explanation: isIdentity
                ? isBn
                  ? 'চলক পদগুলো পরস্পর বাদ হয়ে দুই পাশ সর্বদা সমান থাকছে।'
                  : 'Variable terms cancel and both sides remain identically equal.'
                : isBn
                ? 'চলক পদগুলো বাদ যাওয়ার পর অসম দুটি সংখ্যা পাওয়া যায়।'
                : 'Variable terms cancel, leaving an impossible equality.',
            },
          ],
          finalAnswer: isIdentity
            ? isBn
              ? 'অসীম সংখ্যক সমাধান (সকল বাস্তব সংখ্যা)'
              : 'Infinitely many solutions (Identity)'
            : isBn
            ? 'কোনো সমাধান নেই'
            : 'No solution',
          deterministicCheck: null,
        };
      }

      const sol = rhsConst / coeff;
      const solDisplay = formatFractionOrInt(rhsConst, coeff);
      const steps: DeterministicSolveResult['steps'] = [];
      let stepNum = 1;

      if (lhsRaw !== formatPolyExpr(lhsPoly, variable) || rhsRaw !== formatPolyExpr(rhsPoly, variable)) {
        steps.push({
          stepNumber: stepNum++,
          title: isBn ? 'উভয় পক্ষ বিস্তার ও সরলীকরণ' : 'Expand & Simplify Both Sides',
          expression: `$${formatPolyExpr(lhsPoly, variable)} = ${formatPolyExpr(rhsPoly, variable)}$`,
          explanation: isBn
            ? 'বন্ধনী খুলে এবং সদৃশ পদগুলো একত্র করে সমীকরণটি সহজ আকারে সাজাই।'
            : 'Expand brackets and combine like terms on each side.',
        });
      }

      steps.push({
        stepNumber: stepNum++,
        title: isBn ? 'চলক ও ধ্রুবক পদ আলাদা করা' : 'Isolate the Variable Term',
        expression: `$${formatCleanNumber(coeff)}${variable} = ${formatCleanNumber(rhsConst)}$`,
        explanation: isBn
          ? `চলক যুক্ত পদ বাম দিকে এবং সংখ্যাগুলো ডান দিকে পক্ষান্তর করে পাই $${formatCleanNumber(coeff)}${variable} = ${formatCleanNumber(rhsConst)}$।`
          : `Move variable terms to the left and constant terms to the right side to get $${formatCleanNumber(coeff)}${variable} = ${formatCleanNumber(rhsConst)}$.`,
      });

      if (Math.abs(coeff - 1) > 1e-9) {
        steps.push({
          stepNumber: stepNum++,
          title: isBn ? `সহগ দিয়ে ভাগ করা` : `Divide by the Coefficient`,
          expression: `$${variable} = \\frac{${formatCleanNumber(rhsConst)}}{${formatCleanNumber(coeff)}} = ${solDisplay}$`,
          explanation: isBn
            ? `উভয় পক্ষকে $${toBnDigits(formatCleanNumber(coeff))}$ দ্বারা ভাগ করে $${variable}$-এর মান নির্ণয় করি।`
            : `Divide both sides by $${formatCleanNumber(coeff)}$ to solve for $${variable}$.`,
        });
      }

      const verifyLeft = lhsPoly.b * sol + lhsPoly.c;
      steps.push({
        stepNumber: stepNum++,
        title: isBn ? 'সমাধান যাচাই (শুদ্ধি পরীক্ষা)' : 'Verify by Substitution',
        expression: `$\\text{LHS} = ${formatCleanNumber(verifyLeft)},\\; \\text{RHS} = ${formatCleanNumber(rhsPoly.b * sol + rhsPoly.c)}$`,
        explanation: isBn
          ? `মূল সমীকরণে $${variable} = ${solDisplay}$ বসালে উভয় পক্ষ সমান হয়, তাই উত্তরটি সঠিক।`
          : `Substituting $${variable} = ${solDisplay}$ balances both sides identically.`,
      });

      return {
        problemInterpretation: isBn
          ? `এক চলকবিশিষ্ট সরল সমীকরণ সমাধান: $${lhsRaw} = ${rhsRaw}$`
          : `Solve the linear equation $${lhsRaw} = ${rhsRaw}$ for $${variable}$`,
        relevantFormulas: [
          isBn
            ? 'সমীকরণের ভারসাম্য নিয়ম: উভয় পক্ষে একই সংখ্যা যোগ, বিয়োগ, গুণ বা ভাগ (শূন্য ব্যতীত) করা যায়।'
            : 'Balance Principle: Perform identical inverse operations on both sides.',
        ],
        steps,
        finalAnswer: `$${variable} = ${solDisplay}$`,
        numericValue: String(sol),
        alternativeMethod: isBn
          ? 'বিপরীত প্রক্রিয়া (Backtracking) দিয়েও ডান দিক থেকে উল্টো হিসাব করে x-এর মান বের করা যায়।'
          : 'You can also use backtracking: undo operations in reverse order starting from the right-hand side.',
        similarPracticeProblem: `$4${variable} + 5 = 25$`,
        deterministicCheck: { evaluated: sol, verified: true },
      };
    }
  }

  // 2. Check for "P% of X" or "X এর P%"
  const pctMatch =
    stripped.match(/^(\d+(?:\.\d+)?)\s*%\s*of\s*(\d+(?:\.\d+)?)$/i) ||
    stripped.match(/^(\d+(?:\.\d+)?)\s*এর\s*(\d+(?:\.\d+)?)\s*%$/i);
  if (pctMatch) {
    const pct = parseFloat(stripped.includes('এর') ? pctMatch[2] : pctMatch[1]);
    const base = parseFloat(stripped.includes('এর') ? pctMatch[1] : pctMatch[2]);
    const ans = (pct / 100) * base;
    const ansStr = formatCleanNumber(ans);
    return {
      problemInterpretation: isBn
        ? `${toBnDigits(base)} এর ${toBnDigits(pct)}% নির্ণয়`
        : `Find ${pct}% of ${base}`,
      relevantFormulas: ['$\\text{Value} = \\frac{p}{100} \\times \\text{Base}$'],
      steps: [
        {
          stepNumber: 1,
          title: isBn ? 'শতকরাকে ভগ্নাংশে রূপান্তর' : 'Convert Percentage to Fraction',
          expression: `$${pct}\\% = \\frac{${pct}}{100} = ${formatCleanNumber(pct / 100)}$`,
          explanation: isBn
            ? 'শতকরা চিহ্ন (%) মানে ১০০ ভাগের মধ্যে কত ভাগ।'
            : 'Percent means parts per hundred, so divide by 100.',
        },
        {
          stepNumber: 2,
          title: isBn ? 'মূল সংখ্যার সাথে গুণ' : 'Multiply by the Base Value',
          expression: `$${formatCleanNumber(pct / 100)} \\times ${base} = ${ansStr}$`,
          explanation: isBn
            ? `দশমিক বা ভগ্নাংশটিকে ${toBnDigits(base)} দিয়ে গুণ করলে ফলাফল ${toBnDigits(ansStr)} পাওয়া যায়।`
            : `Multiplying gives ${ansStr}.`,
        },
      ],
      finalAnswer: `$${ansStr}$`,
      numericValue: ansStr,
      alternativeMethod: isBn
        ? `প্রথমে ১০% বের করে (${toBnDigits(formatCleanNumber(base * 0.1))}) গুণিতক দিয়েও হিসাব করা যায়।`
        : `Find 10% (${formatCleanNumber(base * 0.1)}) or 1% (${formatCleanNumber(base * 0.01)}) mentally and scale up.`,
      similarPracticeProblem: '$25\\%\\text{ of } 160$',
      deterministicCheck: { evaluated: ans, verified: true },
    };
  }

  // 3. Pure numeric expression evaluation (arithmetic, fractions, roots, powers)
  const numericVal = evaluateNumericExpression(stripped);
  if (numericVal !== null) {
    const cleanAns = formatCleanNumber(numericVal);
    return {
      problemInterpretation: isBn
        ? `গাণিতিক রাশির মান নির্ণয়: $${stripped}$`
        : `Evaluate the mathematical expression $${stripped}$`,
      relevantFormulas: [
        isBn
          ? 'BODMAS / PEMDAS নিয়ম: বন্ধনী → সূচক/মূল → ভাগ ও গুণ → যোগ ও বিয়োগ'
          : 'Order of Operations (PEMDAS / BODMAS): Brackets → Powers/Roots → Multiply/Divide → Add/Subtract',
      ],
      steps: [
        {
          stepNumber: 1,
          title: isBn ? 'গাণিতিক রাশি বিশ্লেষণ' : 'Parse Mathematical Structure',
          expression: `$${stripped}$`,
          explanation: isBn
            ? 'প্রথমে বন্ধনী ও সূচকের কাজ এবং এরপর বাম থেকে ডানে গুণ/ভাগ ও যোগ/বিয়োগ সম্পন্ন করি।'
            : 'Apply the standard order of operations: simplify grouping symbols and powers first, then multiply/divide, then add/subtract.',
        },
        {
          stepNumber: 2,
          title: isBn ? 'হিসাব ও সরলীকরণ' : 'Compute Exact Value',
          expression: `$${stripped} = ${cleanAns}$`,
          explanation: isBn
            ? `সকল প্রক্রিয়া সঠিকভাবে সম্পন্ন করে মান পাই $${toBnDigits(cleanAns)}$।`
            : `Evaluating every operation yields $${cleanAns}$.`,
        },
      ],
      finalAnswer: `$${cleanAns}$`,
      numericValue: String(numericVal),
      deterministicCheck: { evaluated: numericVal, verified: true },
    };
  }

  // 4. Structured Word Problem Heuristic (Triangle Area / Rectangle / Circle)
  const nums = (normalizeBengaliDigits(problem).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  const lower = problem.toLowerCase();
  if (
    (lower.includes('triangle') || problem.includes('ত্রিভুজ')) &&
    (lower.includes('area') || problem.includes('ক্ষেত্রফল')) &&
    nums.length >= 2
  ) {
    const [b, h] = nums;
    const area = 0.5 * b * h;
    const areaStr = formatCleanNumber(area);
    return {
      problemInterpretation: isBn
        ? `ভূমি ${toBnDigits(b)} এবং উচ্চতা ${toBnDigits(h)} বিশিষ্ট ত্রিভুজের ক্ষেত্রফল নির্ণয়`
        : `Find the area of a triangle with base ${b} and height ${h}`,
      relevantFormulas: ['$\\text{Area} = \\frac{1}{2} \\times \\text{base} \\times \\text{height}$'],
      steps: [
        {
          stepNumber: 1,
          title: isBn ? 'সূত্রে মান বসানো' : 'Substitute Base and Height',
          expression: `$\\text{Area} = \\frac{1}{2} \\times ${b} \\times ${h}$`,
          explanation: isBn
            ? `ত্রিভুজের ক্ষেত্রফল সমান ভূমি ও উচ্চতার গুণফলের অর্ধেক।`
            : 'Triangle area is half the product of its perpendicular base and height.',
        },
        {
          stepNumber: 2,
          title: isBn ? 'গুণফল নির্ণয়' : 'Calculate Result',
          expression: `$\\text{Area} = ${areaStr}$`,
          explanation: isBn
            ? `অতএব ত্রিভুজটির ক্ষেত্রফল ${toBnDigits(areaStr)} বর্গ একক।`
            : `Therefore, the area is ${areaStr} square units.`,
        },
      ],
      finalAnswer: `$${areaStr}$`,
      numericValue: String(area),
      deterministicCheck: { evaluated: area, verified: true },
    };
  }

  // 5. General Structured Guidance for Free-Text Problems
  return {
    problemInterpretation: isBn
      ? `সমস্যা: ${problem}`
      : `Problem statement: ${problem}`,
    relevantFormulas: [
      isBn
        ? 'প্রদত্ত তথ্য → অজানা রাশি ($x$) → সমীকরণ গঠন → সমাধান ও যাচাই'
        : 'Identify Knowns → Define Variable ($x$) → Form Equation → Solve & Check',
    ],
    steps: [
      {
        stepNumber: 1,
        title: isBn ? 'প্রদত্ত তথ্য চিহ্নিত করা' : 'Identify Given Quantities',
        expression: problem,
        explanation: isBn
          ? 'প্রশ্নে কী কী মান দেওয়া আছে এবং কী নির্ণয় করতে বলা হয়েছে তা আলাদা করে লিখুন।'
          : 'List the given values and clearly define what quantity you need to find.',
      },
      {
        stepNumber: 2,
        title: isBn ? 'গাণিতিক সমীকরণ তৈরি' : 'Write as a Mathematical Expression or Equation',
        expression: isBn ? 'যেমন: `3x - 7 = 14` অথবা `(12 * 9) / 2`' : 'Example: `3x - 7 = 14` or `(12 * 9) / 2`',
        explanation: isBn
          ? 'যদি সরাসরি সমীকরণ বা রাশি আকারে (যেমন `3x - 7 = 14` বা `15% of 200`) লিখেন, তবে নির্ভুল ধাপে ধাপে উত্তর স্বয়ংক্রিয়ভাবে হিসাব করা হবে।'
          : 'Enter the exact equation or arithmetic expression (like `3x - 7 = 14` or `15% of 200`) for instant deterministic step-by-step solving.',
      },
    ],
    finalAnswer: isBn
      ? 'উপরে সমীকরণ বা সংখ্যাবাচক রাশি লিখলে সরাসরি সমাধান পাবেন'
      : 'Write the numeric expression or equation to compute the exact answer',
    deterministicCheck: null,
  };
}
