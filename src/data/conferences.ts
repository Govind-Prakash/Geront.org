export type Conference = {
  slug: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
  startDate: string;
  endDate: string;
};

export const UPCOMING_CONFERENCES: Conference[] = [
  { slug: "ardd-2027", name: "Aging Research & Drug Discovery (ARDD) 2027", city: "Copenhagen", country: "Denmark", lat: 55.6761, lng: 12.5683, startDate: "2027-08-23", endDate: "2027-08-27" },
  { slug: "gsa-2026", name: "Gerontological Society of America Annual Meeting", city: "New Orleans", country: "USA", lat: 29.9511, lng: -90.0715, startDate: "2027-11-12", endDate: "2027-11-15" },
  { slug: "cshl-aging-2027", name: "Cold Spring Harbor Aging Meeting", city: "Cold Spring Harbor", country: "USA", lat: 40.8679, lng: -73.4707, startDate: "2027-09-28", endDate: "2027-10-02" },
  { slug: "grc-aging-2027", name: "Gordon Research Conference on Aging", city: "Les Diablerets", country: "Switzerland", lat: 46.3487, lng: 7.1870, startDate: "2027-07-11", endDate: "2027-07-16" },
  { slug: "embo-aging-2027", name: "EMBO Molecular Mechanisms of Ageing", city: "Heidelberg", country: "Germany", lat: 49.3988, lng: 8.6724, startDate: "2027-06-20", endDate: "2027-06-24" },
  { slug: "longevity-summit-2027", name: "Longevity Summit Dublin", city: "Dublin", country: "Ireland", lat: 53.3498, lng: -6.2603, startDate: "2027-05-15", endDate: "2027-05-17" },
  { slug: "keystone-aging-2027", name: "Keystone Symposia on Aging", city: "Vancouver", country: "Canada", lat: 49.2827, lng: -123.1207, startDate: "2027-03-14", endDate: "2027-03-18" },
];
