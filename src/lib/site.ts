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
  address: "Gulamipur Ganpa, Sirathu, Kaushambi, Uttar Pradesh – 212217",
  // Empty values are hidden on the site.
  phones: ["+91 88875 99855", "+91 96212 06166"], // spaces are only for display
  udise: ["09444109475", "09440801712"],
  schoolCode: "571405",
  whatsapp: "919621206166", // digits only with country code, e.g. "919876543210" — empty hides the WhatsApp button
  email: "slschool.support@gmail.com",
  timings: "Mon – Sat, 8:00 AM – 2:00 PM",
  mapQuery: "Gulamipur Ganpa, Sirathu, Kaushambi, Uttar Pradesh 212217",
  admissionSession: "2027–28", // TODO: confirm
  developer: { name: "Cliccx Technology", url: "https://cliccx.com/" },
  social: { facebook: "", instagram: "", youtube: "" },
};

/** tel: link for a phone number written like "+91 88875 99855". */
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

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
      { href: "/director-message", label: "Director's Message" },
      { href: "/principal-message", label: "Principal's Message" },
      { href: "/vice-principal-message", label: "Vice Principal's Message" },
      { href: "/facilities", label: "Facilities" },
    ],
  },
  { href: "/admission", label: "Admission" },
  { href: "/notices", label: "Notice Board" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

/** Photos live in public/images/. */
export const principal = {
  name: "Mrs. Poonam Maurya",
  title: "Principal",
  photo: "/images/principal.jpg",
  short:
    "Every child carries a spark. Our role as teachers is to nurture it with love, patience and discipline, so that each student grows in knowledge, confidence and good character.",
  message: [
    "Dear Parents and Dear Students,",
    "It gives me great joy to welcome you to S.L. International School. As Principal, I see our school as a second home for every child — a place where they are cared for, guided and encouraged to become the best version of themselves.",
    "Education is not only about marks and certificates. It is about raising children who are curious, confident, honest and kind. Our teachers work closely with each student, planning lessons so that children truly understand concepts instead of simply memorising them. Regular assessments help us notice early when a child needs extra support, and we give that support with patience.",
    "School life at S.L. International goes far beyond the classroom. Morning assembly, sports, swimming, cultural programmes, competitions and the celebration of our festivals and national days help our students build discipline, teamwork, and pride in our heritage. We especially encourage our girls and boys alike to speak up, take part and lead with confidence.",
    "Good habits are formed early. Punctuality, cleanliness, respect for elders and teachers, and kindness towards classmates are values we practise every day, so that they stay with our students for life.",
    "Parents are our partners in this journey. A child learns best when home and school work together, so I request you to stay in regular touch with your child's teachers, attend parent–teacher meetings and share your suggestions with us. Our doors are always open.",
    "To our students: dream big, work hard and never stop asking questions. Your teachers believe in you. To all parents, I extend a warm invitation to visit our campus and see our children learning and growing. Together, let us give them the strong foundation they deserve.",
  ],
};

export const vicePrincipal = {
  name: "Mr. Ajay Maurya",
  title: "Vice Principal",
  photo: "/images/vice-principal-ajay-maurya.jpg",
  short:
    "Discipline and good habits are the backbone of success. We make sure every day at school is well organised, safe and focused on learning, so that every child can give their best.",
  message: [
    "Dear Parents and Dear Students,",
    "It is a privilege to serve S.L. International School as Vice Principal. My role is to make sure that the school runs smoothly every single day — that classes begin on time, teaching follows a clear plan, examinations are fair and well organised, and every child is safe and cared for from the moment they arrive until they return home.",
    "I firmly believe that discipline is not about fear; it is about building good habits. Punctuality, a neat uniform, completed homework, respect for teachers and kindness towards classmates may seem like small things, but together they shape a student's character and prepare them for success in life.",
    "Our teachers keep a close watch on each student's progress. Regular class tests, timely feedback and extra attention for those who need it help us make sure no child is left behind. At the same time, we encourage talented students to aim higher through competitions, projects and leadership roles.",
    "Sports, morning assembly, cultural programmes and celebrations are an important part of school life here. They teach teamwork, confidence and responsibility — lessons that books alone cannot teach.",
    "I request all parents to stay in close contact with the school: check your child's diary regularly, ensure regular attendance, and feel free to meet us whenever you have a concern or suggestion. When parents and teachers work together, children flourish.",
    "To my dear students: be punctual, be honest, work hard and respect everyone around you. Success will surely follow. I wish every one of you a bright and happy future.",
  ],
};

export const director = {
  name: "Rajeev Kumar Maurya",
  title: "Director",
  photo: "/images/director.jpg",
  short:
    "Every child in Kaushambi deserves a school that opens doors to the world. Our aim is to give them quality, modern education close to home — with care, discipline and strong values.",
  message: [
    "Dear Parents, Students and Well-wishers,",
    "It is my privilege to welcome you to S.L. International School. This school was built on a simple belief: a child growing up in Gulamipur Ganpa and the villages around Kaushambi deserves the same quality of education, and the same opportunities, as a child in any big city of India.",
    "Education is the strongest foundation we can give our children. It shapes not only their careers, but their character, their confidence and the way they serve their families and society. That is why we have worked to create a campus where children feel safe, happy and eager to learn — with bright, spacious classrooms, a large green playground, a swimming pool, safe school transport and, most importantly, teachers who care.",
    "Our motto — Knowledge, Discipline, Success — is a promise we make to every family. Knowledge, so that our students understand the world and think for themselves. Discipline, so that they build good habits, respect for others and the will to work hard. Success, not only in examinations, but in life — as honest, responsible and compassionate human beings.",
    "We are proud of our roots and our culture. Alongside modern teaching, we celebrate our festivals, our national days and the values our elders taught us, so that our students grow up confident in who they are and ready to face the future.",
    "Parents are our most important partners. I invite you to stay closely connected with the school, to share your suggestions with us, and to walk alongside your child at every step of this journey.",
    "I thank every parent for the trust you place in us. To families who are considering S.L. International School, I extend a warm invitation: visit our campus, meet our teachers, and see for yourself the care we give each child. Together, let us build a brighter future for our children and for our region.",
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
