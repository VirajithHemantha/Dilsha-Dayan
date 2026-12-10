export const weddingDate = new Date('2027-01-09T08:30:00+05:30');
export const weddingDateShort = '09 . 01 . 2027';
export const weddingDateLong = 'Saturday, January 9, 2027';

function mapSearch(name: string, address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${address}`)}`;
}

const churchName = 'Methodist Church';
const churchAddress = 'Thampala, Raddolugama';
const receptionName = 'Dhanamuthu Hotel and Banquets';
const receptionAddress = '23/B, Kimbulapitiya Rd, Negombo';

export const church = {
  name: churchName,
  address: churchAddress,
  time: '8:30 AM',
  mapUrl: mapSearch(churchName, churchAddress),
};

export const reception = {
  name: receptionName,
  address: receptionAddress,
  time: '11:00 AM',
  mapUrl: mapSearch(receptionName, receptionAddress),
};

