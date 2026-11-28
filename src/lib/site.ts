/**
 * ─────────────────────────────────────────────────────────────────────────────
 *  SCHOOL DETAILS — edit this file to change text across the whole website.
 *  Items marked TODO are placeholders that the school must confirm.
 * ─────────────────────────────────────────────────────────────────────────────
 */
export const school = {
  name: "S.L. International School",
  shortName: "SL International",
  place: "Gulamipur Ganpa, Kaushambi",
  motto: ["Knowledge", "Discipline", "Success"],
  // TODO: confirm full postal address, phone, email and WhatsApp number.
  address: "Gulamipur Ganpa, District Kaushambi, Uttar Pradesh",
  // Empty values are hidden on the site.
  phone: "", // e.g. "+91 98765 43210"
  whatsapp: "", // digits only with country code, e.g. "919876543210" — empty hides the WhatsApp button
  email: "", // e.g. "info@yourschool.in"
  timings: "Mon – Sat, 8:00 AM – 2:00 PM",
  mapQuery: "Gulamipur Ganpa, Kaushambi, Uttar Pradesh",
  admissionSession: "2027–28", // TODO: confirm
  social: { facebook: "", instagram: "", youtube: "" },
};

export const classes = [
  "Nursery", "LKG", "UKG",
  "Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6",
  "Class 7", "Class 8", "Class 9", "Class 10", "Class 11", "Class 12",
];

export const nav = [
  { href: "/", label: "Home" },
  {
    label: "About",
    href: "/about",
    children: [
      { href: "/about", label: "About the School" },
      { href: "/principal-message", label: "Principal's Message" },
      { href: "/director-message", label: "Director's Message" },
      { href: "/facilities", label: "Facilities" },
    ],
  },
  { href: "/admission", label: "Admission" },
  { href: "/notices", label: "Notice Board" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

/** TODO: replace name and photo once the school shares them. Photo goes in public/images/. */
export const principal = {
  name: "Principal",
  title: "Principal",
  photo: "", // e.g. "/images/principal.jpg"
  short:
    "At S.L. International School we believe every child carries a spark. Our role is to nurture it with care, discipline and good teaching, so that each student grows in knowledge and character.",
  message: [
    "Dear Parents and Students,",
    "It gives me great pleasure to welcome you to S.L. International School. Education, for us, is not only about marks and certificates. It is about shaping young people who are curious, confident, honest and kind.",
    "Our teachers work closely with every child. Classes are planned so that students understand concepts rather than memorise them, and regular assessments help us identify where a child needs extra support. Alongside academics, morning assembly, sports, cultural programmes and celebrations of our national days build discipline, teamwork and pride in our heritage.",
    "We see parents as partners. A child learns best when home and school work together, and our doors are always open for you to meet us, share concerns and celebrate progress.",
    "I invite you to visit our campus, meet our teachers and see our students at work. Together, let us give our children the foundation they deserve.",
  ],
};

export const director = {
  name: "Director",
  title: "Director",
  photo: "",
  short:
    "Our vision is to bring quality, modern education to Kaushambi — with a safe campus, caring teachers and facilities that let every child discover what they are good at.",
  message: [
    "Dear Parents, Students and Well-wishers,",
    "S.L. International School was founded with a simple belief: children in our region deserve the same quality of education and opportunity as children anywhere in the country.",
    "That belief has guided every decision we have made — from our spacious, well-ventilated classrooms and large green playground to our swimming pool, safe school transport and a team of dedicated teachers. We want school to be a place children look forward to every morning.",
    "Our motto — Knowledge, Discipline, Success — reflects what we hope each student takes with them: a love of learning, the habit of hard work, and the confidence to succeed in whatever path they choose.",
    "I thank all parents for the trust they place in us, and I warmly welcome new families to become part of the S.L. International School family.",
  ],
};

export const facilities = [
  { icon: "📚", title: "Spacious Classrooms", text: "Bright, airy classrooms with comfortable seating and a focused learning environment.", image: "/images/senior-classroom.jpg" },
  { icon: "🏊", title: "Swimming Pool", text: "Supervised swimming for students to build fitness, confidence and water safety.", image: "/images/swimming-pool.jpg" },
  { icon: "⚽", title: "Large Playground", text: "A wide green ground for cricket, football, athletics, drills and outdoor games.", image: "/images/sports-ground.jpg" },
  { icon: "🚌", title: "School Transport", text: "School buses covering nearby villages and towns, parked in a covered bus shed.", image: "/images/transport.jpg" },
  { icon: "🌳", title: "Green Campus", text: "Lawns, gardens and trees that make the campus clean, calm and healthy.", image: "/images/campus-garden.jpg" },
  { icon: "🎭", title: "Cultural Activities", text: "National days, Teacher's Day, competitions and celebrations throughout the year.", image: "/images/event-mere-sapno-ka-bharat.jpg" },
  { icon: "🧒", title: "Joyful Primary Wing", text: "Colourful, child-friendly classrooms where little ones play, learn and grow together.", image: "/images/primary-classroom.jpg" },
  { icon: "🎖️", title: "Discipline & Values", text: "Daily morning assembly, uniforms and house activities that build character.", image: "/images/assembly-1.jpg" },
];

export type GalleryPhoto = { src: string; caption: string; category: string };

export const GALLERY_CATEGORIES = ["Campus", "Classrooms", "Sports", "Events"];

export const galleryPhotos: GalleryPhoto[] = [
  { src: "/images/campus-front.jpg", caption: "Main school building", category: "Campus" },
  { src: "/images/campus-panorama.jpg", caption: "Campus view", category: "Campus" },
  { src: "/images/reception.jpg", caption: "Reception", category: "Campus" },
  { src: "/images/principal-office.jpg", caption: "Principal's office", category: "Campus" },
  { src: "/images/campus-garden.jpg", caption: "School garden", category: "Campus" },
  { src: "/images/transport.jpg", caption: "School buses and lawn", category: "Campus" },
  { src: "/images/bus-shed.jpg", caption: "Covered bus shed", category: "Campus" },
  { src: "/images/primary-classroom.jpg", caption: "Primary classroom — Play, Learn, Grow Together", category: "Classrooms" },
  { src: "/images/senior-classroom.jpg", caption: "Senior classroom", category: "Classrooms" },
  { src: "/images/assembly-1.jpg", caption: "Morning assembly", category: "Sports" },
  { src: "/images/assembly-2.jpg", caption: "Morning assembly", category: "Sports" },
  { src: "/images/sports-ground.jpg", caption: "Games on the sports ground", category: "Sports" },
  { src: "/images/playground-aerial.jpg", caption: "Playground", category: "Sports" },
  { src: "/images/playground-aerial-2.jpg", caption: "Drill on the playground", category: "Sports" },
  { src: "/images/morning-play.jpg", caption: "Outdoor activities", category: "Sports" },
  { src: "/images/swimming-pool.jpg", caption: "Swimming pool", category: "Sports" },
  { src: "/images/teachers-day-1.jpg", caption: "Teacher's Day celebration", category: "Events" },
  { src: "/images/teachers-day-2.jpg", caption: "Teacher's Day celebration", category: "Events" },
  { src: "/images/teachers-day-3.jpg", caption: "Teacher's Day group photo", category: "Events" },
  { src: "/images/event-mere-sapno-ka-bharat.jpg", caption: "“Mere Sapno Ka Bharat” programme", category: "Events" },
  { src: "/images/award-ceremony.jpg", caption: "Award ceremony", category: "Events" },
  { src: "/images/student-prize.jpg", caption: "Prize distribution", category: "Events" },
  { src: "/images/celebration.jpg", caption: "Celebration in school", category: "Events" },
];

export const heroSlides = [
  { src: "/images/campus-front.jpg", title: "Welcome to S.L. International School", text: "Knowledge • Discipline • Success" },
  { src: "/images/assembly-1.jpg", title: "Discipline that builds character", text: "Every day begins with a proud morning assembly" },
  { src: "/images/primary-classroom.jpg", title: "Play, Learn, Grow Together", text: "A joyful start for our youngest learners" },
  { src: "/images/sports-ground.jpg", title: "Room to run, play and grow", text: "A large green campus with sports and swimming" },
];
