export type Institute = {
  slug: string;
  name: string;
  city: string;
  country: string;
  lat: number;
  lng: number;
};

export const INSTITUTES: Institute[] = [
  { slug: "buck", name: "Buck Institute for Research on Aging", city: "Novato", country: "USA", lat: 38.0919, lng: -122.5697 },
  { slug: "max-planck-aging", name: "Max Planck Institute for Biology of Ageing", city: "Cologne", country: "Germany", lat: 50.9367, lng: 6.9586 },
  { slug: "fli-jena", name: "Leibniz Institute on Aging – Fritz Lipmann Institute", city: "Jena", country: "Germany", lat: 50.9271, lng: 11.5892 },
  { slug: "eriba", name: "European Research Institute for the Biology of Ageing", city: "Groningen", country: "Netherlands", lat: 53.2200, lng: 6.5665 },
  { slug: "usc-davis", name: "USC Leonard Davis School of Gerontology", city: "Los Angeles", country: "USA", lat: 34.0224, lng: -118.2851 },
  { slug: "harvard-glenn", name: "Harvard Paul F. Glenn Center for Biology of Aging", city: "Boston", country: "USA", lat: 42.3362, lng: -71.1058 },
  { slug: "einstein-aging", name: "Albert Einstein Institute for Aging Research", city: "New York", country: "USA", lat: 40.8508, lng: -73.8458 },
  { slug: "mit-glenn", name: "MIT Paul F. Glenn Center for Biology of Aging Research", city: "Cambridge", country: "USA", lat: 42.3601, lng: -71.0942 },
  { slug: "cecad", name: "CECAD Cluster of Excellence on Aging", city: "Cologne", country: "Germany", lat: 50.9240, lng: 6.9153 },
  { slug: "babraham", name: "Babraham Institute", city: "Cambridge", country: "UK", lat: 52.1322, lng: 0.2033 },
  { slug: "crick-aging", name: "Francis Crick Institute (Ageing groups)", city: "London", country: "UK", lat: 51.5316, lng: -0.1281 },
  { slug: "ucl-healthy-ageing", name: "UCL Institute of Healthy Ageing", city: "London", country: "UK", lat: 51.5246, lng: -0.1340 },
  { slug: "pitt-aging", name: "University of Pittsburgh Aging Institute", city: "Pittsburgh", country: "USA", lat: 40.4439, lng: -79.9631 },
  { slug: "mayo-kogod", name: "Mayo Clinic Robert and Arlene Kogod Center on Aging", city: "Rochester", country: "USA", lat: 44.0220, lng: -92.4650 },
  { slug: "nathan-shock-um", name: "Nathan Shock Center — University of Michigan", city: "Ann Arbor", country: "USA", lat: 42.2808, lng: -83.7430 },
  { slug: "nathan-shock-ut", name: "Nathan Shock Center — UT Health San Antonio", city: "San Antonio", country: "USA", lat: 29.5074, lng: -98.5767 },
  { slug: "nathan-shock-einstein", name: "Nathan Shock Center — Einstein", city: "New York", country: "USA", lat: 40.8508, lng: -73.8458 },
  { slug: "nathan-shock-jax", name: "Nathan Shock Center — Jackson Laboratory", city: "Bar Harbor", country: "USA", lat: 44.3876, lng: -68.2039 },
  { slug: "nathan-shock-buck", name: "Nathan Shock Center — Buck/USC", city: "Novato", country: "USA", lat: 38.0919, lng: -122.5697 },
  { slug: "nathan-shock-uab", name: "Nathan Shock Center — UAB/UFlorida", city: "Birmingham", country: "USA", lat: 33.5066, lng: -86.7983 },
  { slug: "cnio-madrid", name: "CNIO Madrid (Aging programs)", city: "Madrid", country: "Spain", lat: 40.4503, lng: -3.7383 },
  { slug: "sens", name: "SENS Research Foundation", city: "Mountain View", country: "USA", lat: 37.3861, lng: -122.0839 },
  { slug: "karolinska-aging", name: "Karolinska Institute (Aging Research Center)", city: "Stockholm", country: "Sweden", lat: 59.3474, lng: 18.0333 },
  { slug: "nus-aging", name: "National University of Singapore (Centre for Healthy Longevity)", city: "Singapore", country: "Singapore", lat: 1.2966, lng: 103.7764 },
  { slug: "riken-bdr", name: "RIKEN Center for Biosystems Dynamics Research (Aging)", city: "Kobe", country: "Japan", lat: 34.6540, lng: 135.0989 },
  { slug: "tokyo-aging", name: "Tokyo Metropolitan Institute for Geriatrics and Gerontology", city: "Tokyo", country: "Japan", lat: 35.7574, lng: 139.7245 },
  { slug: "usyd-charles-perkins", name: "University of Sydney — Charles Perkins Centre", city: "Sydney", country: "Australia", lat: -33.8886, lng: 151.1870 },
  { slug: "unsw-aging", name: "UNSW Ageing Futures Institute", city: "Sydney", country: "Australia", lat: -33.9173, lng: 151.2313 },
  { slug: "bgu-aging", name: "Ben-Gurion University (National Institute on Aging)", city: "Beer Sheva", country: "Israel", lat: 31.2626, lng: 34.8031 },
  { slug: "tata-bangalore", name: "inStem / NCBS (Aging and Neurodegeneration)", city: "Bangalore", country: "India", lat: 13.0729, lng: 77.5805 },
];
