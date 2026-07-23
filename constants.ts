// Utility: Number to French words for invoice total display
export const numberToFrench = (num: number): string => {
  const units = ["", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
  const teens = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
  const tens = ["", "dix", "vingt", "trente", "quarante", "cinquante", "soixante", "soixante-dix", "quatre-vingt", "quatre-vingt-dix"];

  const rounded = Math.round(num * 100) / 100;
  if (rounded === 0) return "Zéro dinar algérien";

  const convertGroup = (n: number): string => {
    if (n === 0) return "";
    let str = "";

    if (n >= 100) {
      const h = Math.floor(n / 100);
      const r = n % 100;
      if (h > 1) {
        str += units[h] + (r === 0 ? " cents" : " cent");
      } else {
        str += "cent";
      }
      if (r > 0) str += " " + convertGroup(r);
      return str;
    }

    if (n < 10) return units[n];
    if (n < 20) return teens[n - 10];

    const t = Math.floor(n / 10);
    const u = n % 10;

    if (t === 7 || t === 9) {
      str += tens[t - 1];
      str += "-" + (u === 1 && t === 7 ? "et-" : "") + teens[u];
    } else {
      str += tens[t];
      if (u > 0) {
        str += (u === 1 && t !== 8 ? "-et-" : "-") + units[u];
      }
    }
    if (t === 8 && u === 0) str += "s";

    return str;
  };

  const integerPart = Math.floor(rounded);
  const decimalPart = Math.round((rounded - integerPart) * 100);

  let result = "";

  if (integerPart >= 1000000) {
    const millions = Math.floor(integerPart / 1000000);
    const remainder = integerPart % 1000000;
    if (millions === 1) result += "un million";
    else result += convertGroup(millions) + " millions";
    if (remainder > 0) result += " " + buildThousands(remainder);
  } else {
    result += buildThousands(integerPart);
  }

  if (decimalPart > 0) {
    result += (integerPart > 0 ? " dinars et " : "") + convertGroup(decimalPart) + (decimalPart === 1 ? " centime" : " centimes");
  } else {
    result += integerPart === 1 ? " dinar algérien" : " dinars algériens";
  }

  return result.charAt(0).toUpperCase() + result.slice(1);

  function buildThousands(n: number): string {
    if (n >= 1000) {
      const thousands = Math.floor(n / 1000);
      const remainder = n % 1000;
      let s = "";
      if (thousands === 1) s += "mille";
      else s += convertGroup(thousands) + " mille";
      if (remainder > 0) s += " " + convertGroup(remainder);
      return s;
    }
    return convertGroup(n);
  }
};