export interface StaffMember {
  name: string;
  role: string;
  phone?: string;
  mobile?: string;
  email?: string;
}

export interface Department {
  name: string;
  description?: string;
  members: StaffMember[];
}

export const departments: Department[] = [
  {
    name: "Direkcija",
    description: "Rukovodstvo i strateško upravljanje sajamskim centrom",
    members: [
      {
        name: "Marko Vujnović",
        role: "Generalni direktor",
        phone: "+381 34 503 500",
        email: "direktor@sumadijasajam.rs",
      },
      {
        name: "Mirjana Zarić",
        role: "Pomoćnik direktora",
        phone: "+381 34 503 500",
      },
      {
        name: "Tehnički sekretar",
        role: "Kabinet direktora i opšta korespondencija",
        phone: "+381 34 503 500",
        email: "info@sumadijasajam.rs",
      },
    ],
  },
  {
    name: "Sektor sajamskih manifestacija i marketinga",
    description: "Organizacija izložbi, odnosi sa izlagačima, mediji i oglašavanje",
    members: [
      {
        name: "Ana Rakić Radivojević",
        role: "Rukovodilac sektora marketinga i manifestacija",
        phone: "+381 34 503 500",
        mobile: "+381 64 899 16 48",
        email: "marketing@sumadijasajam.rs",
      },
      {
        name: "Ana Ljubomirović",
        role: "Koordinator za oblast sajamskih manifestacija",
        phone: "+381 34 503 500",
        email: "manifestacije@sumadijasajam.rs",
      },
    ],
  },
  {
    name: "Tehnička služba i logistika",
    description: "Montaža štandova, priključci, ozvučenje, održavanje i bezbednost hala",
    members: [
      {
        name: "Nebojša Stefanović",
        role: "Šef tehničke službe",
        phone: "+381 34 503 500",
        mobile: "+381 64 899 16 43",
        email: "tehnika@sumadijasajam.rs",
      },
    ],
  },
  {
    name: "Sektor kadrovsko-pravnih i poslova naplate",
    description: "Pravna akta, javne nabavke, ugovori, finansije i fakturisanje",
    members: [
      {
        name: "Ana Glišović",
        role: "Rukovodilac sektora kadrovsko-pravnih i poslova naplate",
        phone: "+381 34 503 500",
      },
      {
        name: "Jelena Uzunović",
        role: "Rukovodilac službe kadrovsko-pravnih poslova",
        phone: "+381 34 503 500",
      },
    ],
  },
];
