// Average asking price per square metre (EGP) per Alexandria district.
// Snapshot of backend/data/district_df.csv, used only for the homepage
// visual. x runs west -> east along the coast, z runs from the
// shoreline (0) inland. Positions are schematic, not survey-accurate.
export const districts = [
  { name: 'Borg el Arab', price: 12966, x: -14, z: 5.2 },
  { name: 'King Maryot', price: 39909, x: -11.5, z: 4.4 },
  { name: 'Abu Talat', price: 5038, x: -13.6, z: 0.8 },
  { name: 'El Hanouvel', price: 4365, x: -12, z: 1.2 },
  { name: 'El Amreya', price: 11890, x: -9, z: 3.6 },
  { name: 'Mansheya', price: 10705, x: -6.6, z: 0.7 },
  { name: 'Moharram Bey', price: 13921, x: -5.2, z: 2.6 },
  { name: 'Chatby', price: 35935, x: -4.4, z: 0.6 },
  { name: 'Camp Cesar', price: 29850, x: -3.3, z: 0.6 },
  { name: 'Sporting', price: 26332, x: -2.2, z: 0.6 },
  { name: 'Smouha', price: 36917, x: -2, z: 3.2 },
  { name: 'Cleopatra', price: 24503, x: -1.1, z: 0.8 },
  { name: 'Sidi Gaber', price: 21327, x: -0.6, z: 2.1 },
  { name: 'Stanley', price: 33195, x: 0.2, z: 0.5 },
  { name: 'Roshdy', price: 30190, x: 0.6, z: 1.7 },
  { name: 'Glim', price: 26198, x: 1.3, z: 0.6 },
  { name: 'Kafr Abdo', price: 27406, x: 1.6, z: 2.4 },
  { name: 'San Stefano', price: 42402, x: 2.4, z: 0.6 },
  { name: 'Fleming', price: 15624, x: 2.6, z: 1.8 },
  { name: 'Bolkly', price: 19766, x: 2.7, z: 3.1 },
  { name: 'Ganaklis', price: 17394, x: 3.5, z: 0.8 },
  { name: 'Saba Basha', price: 28155, x: 3.7, z: 2.2 },
  { name: 'Bakoos', price: 7108, x: 4.2, z: 3.4 },
  { name: 'Zezenia', price: 20835, x: 4.7, z: 1.6 },
  { name: 'Sidi Bishr', price: 14505, x: 5.3, z: 0.7 },
  { name: 'Laurent', price: 26370, x: 5.9, z: 2.3 },
  { name: 'Miami', price: 17849, x: 6.8, z: 0.8 },
  { name: 'Al Asafra', price: 13605, x: 8.2, z: 1.0 },
  { name: 'El Mandara', price: 14588, x: 9.6, z: 0.9 },
  { name: 'Montazah', price: 20476, x: 11, z: 1.1 },
  { name: 'El Mamoura', price: 13581, x: 12.5, z: 0.9 },
];

export const maxPrice = Math.max(...districts.map((d) => d.price));
export const minPrice = Math.min(...districts.map((d) => d.price));
export const topDistrict = districts.reduce((a, b) => (b.price > a.price ? b : a));

export const formatEGP = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(n);

// Match a district name as the forms spell it ("Kafr-abdo", "Lauren") to this list.
const norm = (s) => s.toLowerCase().replace(/[^a-z]/g, '');
const aliases = {
  lauren: 'laurent',
  lauran: 'laurent',
  bolekly: 'bolkly',
  elchatby: 'chatby',
  kingmariout: 'kingmaryot',
  elasafra: 'alasafra',
  elmontazah: 'montazah',
};
export const findDistrict = (name) => {
  if (!name) return undefined;
  const k = aliases[norm(name)] || norm(name);
  return districts.find((d) => norm(d.name) === k);
};
