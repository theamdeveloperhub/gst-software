export const STATES = [
  { code: "35", name: "Andaman & Nicobar Islands" }, { code: "28", name: "Andhra Pradesh" },
  { code: "12", name: "Arunachal Pradesh" }, { code: "18", name: "Assam" }, { code: "10", name: "Bihar" },
  { code: "04", name: "Chandigarh" }, { code: "22", name: "Chhattisgarh" },
  { code: "26", name: "Dadra & Nagar Haveli and Daman & Diu" }, { code: "25", name: "Goa" },
  { code: "24", name: "Gujarat" }, { code: "06", name: "Haryana" }, { code: "02", name: "Himachal Pradesh" },
  { code: "01", name: "Jammu & Kashmir" }, { code: "20", name: "Jharkhand" }, { code: "29", name: "Karnataka" },
  { code: "32", name: "Kerala" }, { code: "37", name: "Ladakh" }, { code: "31", name: "Lakshadweep" },
  { code: "23", name: "Madhya Pradesh" }, { code: "27", name: "Maharashtra" }, { code: "14", name: "Manipur" },
  { code: "17", name: "Meghalaya" }, { code: "15", name: "Mizoram" }, { code: "13", name: "Nagaland" },
  { code: "07", name: "Delhi" }, { code: "21", name: "Odisha" }, { code: "34", name: "Puducherry" },
  { code: "03", name: "Punjab" }, { code: "08", name: "Rajasthan" }, { code: "11", name: "Sikkim" },
  { code: "33", name: "Tamil Nadu" }, { code: "36", name: "Telangana" }, { code: "16", name: "Tripura" },
  { code: "09", name: "Uttar Pradesh" }, { code: "05", name: "Uttarakhand" }, { code: "19", name: "West Bengal" },
];
export const GST_RATES = [0, 3, 5, 12, 18, 28];

export function calcLine(item){
  const qty = Number(item.qty || 0);
  const price = Number(item.price || 0);
  const rate = Number(item.gst || 0);
  const base = qty * price;
  if (item.inclusive && rate>0) {
    const taxable = base / (1 + rate/100);
    const gst = base - taxable;
    return { taxable, gst, amount: base };
  } else {
    const gst = base * (rate/100);
    const taxable = base;
    return { taxable, gst, amount: taxable + gst };
  }
}
export function roundTo(value, mode) {
  if (mode==='rupee') return Math.round(value);
  if (mode==='paise') return Math.round(value*20)/20; // step 0.05
  return value;
}
export function stateName(code){ const s = STATES.find(x=>x.code===code); return s? s.name : code; }