/* ==============================================
   STUBUU - IB Related Websites Catalog & Personalization
   Provides up to 50 personalized IB website suggestions per week
   ============================================== */

const IB_WEEKLY_LIMIT = 50;
const IB_INITIAL_BATCH = 12;
const IB_LOAD_MORE_STEP = 12;

const DEFAULT_IB_PREFERENCES = {
    programme: 'all', // 'all', 'dp', 'myp', 'cp'
    level: 'all',     // 'all', 'hl', 'sl'
    subjects: [],     // empty = all subjects
    goals: []         // empty = all study goals
};

const IB_SUBJECT_OPTIONS = [
    { id: 'math_aa', labelKey: 'ibSubMathAA' },
    { id: 'math_ai', labelKey: 'ibSubMathAI' },
    { id: 'physics', labelKey: 'ibSubPhysics' },
    { id: 'chemistry', labelKey: 'ibSubChemistry' },
    { id: 'biology', labelKey: 'ibSubBiology' },
    { id: 'cs', labelKey: 'ibSubCS' },
    { id: 'ess', labelKey: 'ibSubESS' },
    { id: 'economics', labelKey: 'ibSubEconomics' },
    { id: 'business', labelKey: 'ibSubBusiness' },
    { id: 'history', labelKey: 'ibSubHistory' },
    { id: 'psychology', labelKey: 'ibSubPsychology' },
    { id: 'english_a', labelKey: 'ibSubEnglishA' },
    { id: 'lang_b', labelKey: 'ibSubLangB' },
    { id: 'arts', labelKey: 'ibSubArts' },
    { id: 'tok', labelKey: 'ibSubTOK' },
    { id: 'ee', labelKey: 'ibSubEE' },
    { id: 'cas', labelKey: 'ibSubCAS' }
];

const IB_GOAL_OPTIONS = [
    { id: 'notes', labelKey: 'ibGoalNotes' },
    { id: 'practice', labelKey: 'ibGoalPractice' },
    { id: 'ia_ee_tok', labelKey: 'ibGoalIaEeTok' },
    { id: 'videos', labelKey: 'ibGoalVideos' },
    { id: 'flashcards', labelKey: 'ibGoalFlashcards' },
    { id: 'tools', labelKey: 'ibGoalTools' }
];

const IB_WEBSITES = [
    {
        id: 'ibo-official',
        name: 'International Baccalaureate (IBO)',
        url: 'https://www.ibo.org',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['tok', 'ee', 'cas'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'blue',
        icon: 'fa-graduation-cap',
        whatItDoes: 'Official IB portal with curriculum overviews, assessment standards, and programme updates.',
        howItHelps: 'Clarifies official DP, MYP, and CP grading criteria, subject briefs, and core requirements.'
    },
    {
        id: 'revision-village',
        name: 'Revision Village',
        url: 'https://www.revisionvillage.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics', 'chemistry', 'biology', 'economics', 'business'],
        goals: ['practice', 'videos', 'notes'],
        color: 'blue',
        icon: 'fa-square-root-alt',
        whatItDoes: 'IB-specific question bank, past-paper style exams, and step-by-step video solutions.',
        howItHelps: 'Builds exam confidence with difficulty-ranked IB problems and clear markscheme walkthroughs.'
    },
    {
        id: 'bioninja',
        name: 'BioNinja',
        url: 'https://ib.bioninja.com.au',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['biology'],
        goals: ['notes', 'flashcards'],
        color: 'green',
        icon: 'fa-dna',
        whatItDoes: 'Complete IB Biology syllabus notes, labeled diagrams, and topic summaries.',
        howItHelps: 'Breaks down complex SL and HL biology processes into clean, memorable visual pages.'
    },
    {
        id: 'kognity',
        name: 'Kognity',
        url: 'https://kognity.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics', 'chemistry', 'biology', 'economics', 'business', 'history', 'psychology', 'ess', 'tok'],
        goals: ['notes', 'practice'],
        color: 'purple',
        icon: 'fa-book-open',
        whatItDoes: 'Interactive digital IB textbooks aligned with syllabus statements and self-check quizzes.',
        howItHelps: 'Lets you review syllabus-mapped lessons and test understanding right after each topic.'
    },
    {
        id: 'thinkib',
        name: 'InThinking (ThinkIB)',
        url: 'https://www.thinkib.net',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['english_a', 'lang_b', 'history', 'economics', 'business', 'psychology', 'biology', 'chemistry', 'physics', 'ess', 'math_aa', 'math_ai', 'arts', 'tok', 'ee'],
        goals: ['notes', 'ia_ee_tok', 'practice'],
        color: 'orange',
        icon: 'fa-lightbulb',
        whatItDoes: 'Subject-specific IB portals packed with curated case studies, exam strategies, and IA guides.',
        howItHelps: 'Helps you prepare Paper 1/2/3 responses and structure stronger internal assessments.'
    },
    {
        id: 'savemyexams-ib',
        name: 'Save My Exams (IB)',
        url: 'https://www.savemyexams.com/dp/',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics', 'chemistry', 'biology', 'economics', 'business', 'psychology'],
        goals: ['notes', 'practice', 'flashcards'],
        color: 'blue',
        icon: 'fa-check-double',
        whatItDoes: 'Concise IB revision notes, topic questions, and worked model answers.',
        howItHelps: 'Speeds up exam prep by focusing strictly on syllabus-tested concepts and common pitfalls.'
    },
    {
        id: 'clastify',
        name: 'Clastify',
        url: 'https://www.clastify.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['ee', 'tok', 'math_aa', 'math_ai', 'physics', 'chemistry', 'biology', 'economics', 'business', 'history', 'psychology', 'english_a', 'cs', 'ess'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'purple',
        icon: 'fa-file-alt',
        whatItDoes: 'Library of graded IB Internal Assessments, Extended Essays, and TOK exemplars.',
        howItHelps: 'Shows real formatting, research questions, and evaluation depth that score top marks.'
    },
    {
        id: 'theoryofknowledge-net',
        name: 'TheoryofKnowledge.net',
        url: 'https://www.theoryofknowledge.net',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['tok'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'orange',
        icon: 'fa-brain',
        whatItDoes: 'Dedicated TOK hub covering Areas of Knowledge, themes, exhibitions, and essay prompts.',
        howItHelps: 'Helps you unpack prescribed TOK essay titles and connect real-world objects to knowledge questions.'
    },
    {
        id: 'toktoday',
        name: 'TOK Today',
        url: 'https://www.toktoday.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['tok'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'red',
        icon: 'fa-compass',
        whatItDoes: 'Accessible TOK blog with current news examples, prompt breakdowns, and exhibition tips.',
        howItHelps: 'Supplies fresh real-life situations to strengthen your TOK arguments and analysis.'
    },
    {
        id: 'studynova',
        name: 'Studynova',
        url: 'https://studynova.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['physics', 'chemistry', 'biology', 'math_aa', 'math_ai'],
        goals: ['videos', 'practice', 'notes'],
        color: 'blue',
        icon: 'fa-atom',
        whatItDoes: 'Video lectures, formula explanations, and IB science and math practice quizzes.',
        howItHelps: 'Clarifies difficult HL and SL calculations step by step before mocks and finals.'
    },
    {
        id: 'khan-academy',
        name: 'Khan Academy',
        url: 'https://www.khanacademy.org',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics', 'chemistry', 'biology', 'economics', 'history', 'cs'],
        goals: ['videos', 'practice', 'notes'],
        color: 'green',
        icon: 'fa-chalkboard-teacher',
        whatItDoes: 'Free mastery-based video lessons and interactive exercises across math, science, and humanities.',
        howItHelps: 'Fills foundational knowledge gaps quickly whenever a new IB unit feels overwhelming.'
    },
    {
        id: 'desmos',
        name: 'Desmos Graphing Calculator',
        url: 'https://www.desmos.com/calculator',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics'],
        goals: ['tools', 'ia_ee_tok'],
        color: 'green',
        icon: 'fa-chart-line',
        whatItDoes: 'Interactive browser graphing calculator for functions, derivatives, regressions, and sliders.',
        howItHelps: 'Visualizes transformations and generates clean mathematical graphs for your Math IA.'
    },
    {
        id: 'geogebra',
        name: 'GeoGebra',
        url: 'https://www.geogebra.org',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics'],
        goals: ['tools', 'ia_ee_tok'],
        color: 'blue',
        icon: 'fa-shapes',
        whatItDoes: 'Dynamic geometry, 3D graphing, calculus, and statistics visualization workspace.',
        howItHelps: 'Lets you model 3D shapes, vectors, and geometric proofs for class and Math Explorations.'
    },
    {
        id: 'wolfram-alpha',
        name: 'Wolfram Alpha',
        url: 'https://www.wolframalpha.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics', 'chemistry'],
        goals: ['tools', 'practice'],
        color: 'orange',
        icon: 'fa-calculator',
        whatItDoes: 'Computational engine that solves integrals, matrices, equations, and chemical stoichiometry.',
        howItHelps: 'Verifies complex multi-step math and science calculations while you practice.'
    },
    {
        id: 'phet-simulations',
        name: 'PhET Interactive Simulations',
        url: 'https://phet.colorado.edu',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['physics', 'chemistry', 'biology', 'math_aa', 'math_ai'],
        goals: ['tools', 'videos'],
        color: 'purple',
        icon: 'fa-flask',
        whatItDoes: 'University of Colorado virtual science and math lab simulations.',
        howItHelps: 'Lets you run safe virtual experiments and collect data for science IAs or concept review.'
    },
    {
        id: 'chemguide',
        name: 'Chemguide',
        url: 'https://www.chemguide.co.uk',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['chemistry'],
        goals: ['notes'],
        color: 'blue',
        icon: 'fa-vial',
        whatItDoes: 'In-depth explanations of organic chemistry, bonding, energetics, and equilibrium mechanisms.',
        howItHelps: 'Gives crystal-clear reasoning behind reaction mechanisms that IB HL Chemistry tests heavily.'
    },
    {
        id: 'msjchem',
        name: 'MSJChem',
        url: 'https://www.msjchem.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['chemistry'],
        goals: ['videos', 'notes', 'practice'],
        color: 'green',
        icon: 'fa-atom',
        whatItDoes: 'IB Chemistry topic-by-topic video tutorials, printable notes, and worked examples.',
        howItHelps: 'Covers every IB Chemistry assessment statement in short, focused 5-minute lessons.'
    },
    {
        id: 'richard-thornley',
        name: 'IB Chemistry (Richard Thornley)',
        url: 'https://www.youtube.com/@richthornley',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['chemistry'],
        goals: ['videos'],
        color: 'red',
        icon: 'fa-video',
        whatItDoes: 'Engaging video playlists covering SL/HL IB Chemistry concepts and lab skills.',
        howItHelps: 'Makes tough topics like spectroscopy, periodicity, and kinetics easy to remember.'
    },
    {
        id: 'chris-doner-physics',
        name: 'IB Physics (Chris Doner)',
        url: 'https://www.youtube.com/@chrisdoner',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['physics'],
        goals: ['videos', 'practice'],
        color: 'red',
        icon: 'fa-magnet',
        whatItDoes: 'Detailed IB Physics video lessons covering mechanics, waves, fields, and HL topics.',
        howItHelps: 'Connects physics equations to real intuition and IB exam problem-solving techniques.'
    },
    {
        id: 'gradegorilla',
        name: 'GradeGorilla Physics',
        url: 'https://www.gradegorilla.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['physics'],
        goals: ['practice'],
        color: 'orange',
        icon: 'fa-bolt',
        whatItDoes: 'Self-grading multiple-choice IB Physics quizzes organized by syllabus unit.',
        howItHelps: 'Gives instant Paper 1 practice and pinpoints weak physics subtopics in minutes.'
    },
    {
        id: 'isaac-physics',
        name: 'Isaac Science (Physics & Chem)',
        url: 'https://isaacscience.org',
        programmes: ['dp'],
        levels: ['hl'],
        subjects: ['physics', 'chemistry', 'math_aa'],
        goals: ['practice', 'notes'],
        color: 'purple',
        icon: 'fa-rocket',
        whatItDoes: 'University-backed problem-solving platform with hints for challenging physics and math.',
        howItHelps: 'Sharpens analytical thinking for tough HL Paper 2 calculation and derivation questions.'
    },
    {
        id: 'cheryl-hickman-bio',
        name: 'Cheryl Hickman (IB Biology)',
        url: 'https://www.youtube.com/@cherylhickman',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['biology'],
        goals: ['videos', 'notes'],
        color: 'green',
        icon: 'fa-leaf',
        whatItDoes: 'Full IB Biology SL and HL slideshow lectures aligned directly to syllabus bullet points.',
        howItHelps: 'Walks through every biological pathway slowly so you never miss markscheme keywords.'
    },
    {
        id: 'alex-lee-bio',
        name: 'Alex Lee Biology',
        url: 'https://www.youtube.com/@alexlee7070',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['biology'],
        goals: ['videos'],
        color: 'green',
        icon: 'fa-microscope',
        whatItDoes: 'Clear, hand-drawn IB Biology video tutorials across core and HL genetics/physiology.',
        howItHelps: 'Great for visual learners preparing diagrams and extended-response questions.'
    },
    {
        id: '3blue1brown',
        name: '3Blue1Brown',
        url: 'https://www.3blue1brown.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'cs'],
        goals: ['videos'],
        color: 'blue',
        icon: 'fa-infinity',
        whatItDoes: 'Animated visual explanations of calculus, linear algebra, probability, and neural networks.',
        howItHelps: 'Builds deep mathematical intuition beyond memorizing formulas for Math AA/AI.'
    },
    {
        id: 'pauls-online-math',
        name: "Paul's Online Math Notes",
        url: 'https://tutorial.math.lamar.edu',
        programmes: ['dp'],
        levels: ['hl'],
        subjects: ['math_aa'],
        goals: ['notes', 'practice'],
        color: 'blue',
        icon: 'fa-square-root-alt',
        whatItDoes: 'Detailed algebra, calculus, and differential equation notes with worked practice problems.',
        howItHelps: 'Supports HL Math AA calculus topics with thorough step-by-step solutions.'
    },
    {
        id: 'christos-nikolaidis',
        name: 'Christos Nikolaidis IB Math',
        url: 'https://www.christosnikolaidis.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai'],
        goals: ['notes', 'practice'],
        color: 'orange',
        icon: 'fa-compass',
        whatItDoes: 'Free downloadable IB Math AA & AI lecture notes, exercises, and past-style worksheets.',
        howItHelps: 'Provides structured topic drills tailored specifically to AA and AI SL/HL syllabi.'
    },
    {
        id: 'econplusdal',
        name: 'EconplusDal',
        url: 'https://www.youtube.com/@EconplusDal',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['economics'],
        goals: ['videos', 'ia_ee_tok'],
        color: 'red',
        icon: 'fa-chart-area',
        whatItDoes: 'Focused video lessons on microeconomics, macroeconomics, global economy, and diagram skills.',
        howItHelps: 'Teaches exact diagram labeling and evaluation chains needed for IB Economics essays and IAs.'
    },
    {
        id: 'tutor2u-econ',
        name: 'tutor2u (Economics & Business)',
        url: 'https://www.tutor2u.net',
        programmes: ['dp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['economics', 'business', 'psychology'],
        goals: ['notes', 'practice', 'ia_ee_tok'],
        color: 'purple',
        icon: 'fa-briefcase',
        whatItDoes: 'Revision notes, real-world business case studies, and essay evaluation frameworks.',
        howItHelps: 'Strengthens real-world application and evaluation paragraphs in Economics and Business.'
    },
    {
        id: 'investopedia',
        name: 'Investopedia',
        url: 'https://www.investopedia.com',
        programmes: ['dp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['economics', 'business'],
        goals: ['notes', 'ia_ee_tok'],
        color: 'green',
        icon: 'fa-coins',
        whatItDoes: 'Clear definitions and real-world articles on finance, monetary policy, and business metrics.',
        howItHelps: 'Helps you decode financial ratios, exchange rates, and current-event sources for IAs.'
    },
    {
        id: 'our-world-in-data',
        name: 'Our World in Data',
        url: 'https://ourworldindata.org',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['economics', 'ess', 'history', 'tok', 'ee'],
        goals: ['tools', 'ia_ee_tok'],
        color: 'blue',
        icon: 'fa-globe',
        whatItDoes: 'Research-grade global datasets and interactive charts on economy, climate, and society.',
        howItHelps: 'Supplies reliable empirical data and charts for ESS, Economics, History, and Extended Essays.'
    },
    {
        id: 'ib-psychology-themantic',
        name: 'Themantic Education (IB Psych)',
        url: 'https://www.themantic-education.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['psychology'],
        goals: ['notes', 'ia_ee_tok'],
        color: 'purple',
        icon: 'fa-brain',
        whatItDoes: 'IB Psychology guides covering biological, cognitive, sociocultural studies, and IA structure.',
        howItHelps: 'Simplifies key research studies and shows how to write high-scoring ERQs and SAQs.'
    },
    {
        id: 'simply-psychology',
        name: 'Simply Psychology',
        url: 'https://www.simplypsychology.org',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['psychology', 'tok'],
        goals: ['notes'],
        color: 'blue',
        icon: 'fa-user-check',
        whatItDoes: 'Accessible summaries of classic psychological experiments, theories, and research methods.',
        howItHelps: 'Great quick reference for study aims, procedures, findings, and ethical limitations.'
    },
    {
        id: 'activehistory',
        name: 'ActiveHistory',
        url: 'https://www.activehistory.co.uk',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['history'],
        goals: ['notes', 'practice', 'ia_ee_tok'],
        color: 'orange',
        icon: 'fa-landmark',
        whatItDoes: 'Structured IB History study packs, historiography notes, and source-analysis exercises.',
        howItHelps: 'Trains you to evaluate OPCVL sources for Paper 1 and compare historian perspectives.'
    },
    {
        id: 'mr-allsop-history',
        name: 'Mr Allsop History',
        url: 'https://www.mrallsophistory.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['history'],
        goals: ['videos', 'notes'],
        color: 'red',
        icon: 'fa-scroll',
        whatItDoes: 'Podcasts, timelines, and revision guides for 20th-century authoritarian states and Cold War.',
        howItHelps: 'Reinforces chronological recall and thematic essay evidence for IB History Papers 2 & 3.'
    },
    {
        id: 'ib-ess-science-sauce',
        name: 'Science Sauce (IB ESS & Bio)',
        url: 'https://www.sciencesauceonline.com',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['ess', 'biology'],
        goals: ['notes', 'ia_ee_tok', 'videos'],
        color: 'green',
        icon: 'fa-seedling',
        whatItDoes: 'Syllabus-aligned IB ESS and Biology notes, IA data-processing guides, and videos.',
        howItHelps: 'Clarifies environmental systems case studies and statistical tests for science IAs.'
    },
    {
        id: 'litcharts',
        name: 'LitCharts',
        url: 'https://www.litcharts.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['english_a', 'ee'],
        goals: ['notes', 'ia_ee_tok'],
        color: 'orange',
        icon: 'fa-book',
        whatItDoes: 'Chapter summaries, theme trackers, symbol breakdowns, and literary device analyses.',
        howItHelps: 'Helps you trace global issues and stylistic choices for the IB English Individual Oral.'
    },
    {
        id: 'ib-english-guys',
        name: 'IB English Guys',
        url: 'https://www.youtube.com/@IBEnglishGuys',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['english_a'],
        goals: ['videos', 'ia_ee_tok', 'practice'],
        color: 'red',
        icon: 'fa-pen-fancy',
        whatItDoes: 'Video walkthroughs for Paper 1 unseen analysis, Paper 2 essays, HL Essay, and IO.',
        howItHelps: 'Models high-scoring literary and non-literary commentary structures step by step.'
    },
    {
        id: 'purdue-owl',
        name: 'Purdue OWL',
        url: 'https://owl.purdue.edu',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['ee', 'tok', 'english_a', 'history'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'orange',
        icon: 'fa-quote-right',
        whatItDoes: 'Authoritative academic writing guide covering thesis statements, MLA/APA/Chicago citations.',
        howItHelps: 'Keeps your Extended Essay, TOK Essay, and IAs properly formatted and academically sound.'
    },
    {
        id: 'zotero',
        name: 'Zotero',
        url: 'https://www.zotero.org',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['ee', 'tok', 'history', 'psychology', 'biology', 'chemistry'],
        goals: ['tools', 'ia_ee_tok'],
        color: 'red',
        icon: 'fa-bookmark',
        whatItDoes: 'Free reference manager that collects research sources and generates bibliographies automatically.',
        howItHelps: 'Saves hours formatting citations and organizing sources for your Extended Essay and IAs.'
    },
    {
        id: 'google-scholar',
        name: 'Google Scholar',
        url: 'https://scholar.google.com',
        programmes: ['dp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['ee', 'tok', 'biology', 'chemistry', 'physics', 'psychology', 'economics', 'history', 'ess'],
        goals: ['tools', 'ia_ee_tok'],
        color: 'blue',
        icon: 'fa-search',
        whatItDoes: 'Academic search engine indexing peer-reviewed papers, books, and research studies.',
        howItHelps: 'Finds credible scholarly evidence to support Extended Essay and IA background research.'
    },
    {
        id: 'cs-classroom-ib',
        name: 'IB CompSci Hub',
        url: 'https://ib.compscihub.net',
        programmes: ['dp'],
        levels: ['hl', 'sl'],
        subjects: ['cs'],
        goals: ['notes', 'practice', 'ia_ee_tok'],
        color: 'purple',
        icon: 'fa-laptop-code',
        whatItDoes: 'Topic-by-topic IB Computer Science notes, pseudocode guides, and IA documentation tips.',
        howItHelps: 'Guides you through Option D OOP, HL abstract data structures, and Criterion A–E IA docs.'
    },
    {
        id: 'freecodecamp',
        name: 'freeCodeCamp',
        url: 'https://www.freecodecamp.org',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['cs'],
        goals: ['practice', 'tools'],
        color: 'green',
        icon: 'fa-code',
        whatItDoes: 'Interactive coding lessons in Python, JavaScript, SQL, and algorithms.',
        howItHelps: 'Builds practical programming fluency needed to code your Computer Science IA product.'
    },
    {
        id: 'w3schools',
        name: 'W3Schools',
        url: 'https://www.w3schools.com',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['cs'],
        goals: ['notes', 'tools'],
        color: 'green',
        icon: 'fa-terminal',
        whatItDoes: 'Quick-reference syntax tutorials with live code editors for HTML, SQL, Python, and Java.',
        howItHelps: 'Great fast lookup when debugging database queries or IA web applications.'
    },
    {
        id: 'wordreference',
        name: 'WordReference',
        url: 'https://www.wordreference.com',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['lang_b'],
        goals: ['tools', 'notes'],
        color: 'purple',
        icon: 'fa-language',
        whatItDoes: 'Bilingual dictionaries, verb conjugators, and context forums for world languages.',
        howItHelps: 'Helps you pick idiomatic vocabulary and accurate verb forms for Language B writing.'
    },
    {
        id: 'spanishdict',
        name: 'SpanishDictionary.com',
        url: 'https://www.spanishdict.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['lang_b'],
        goals: ['tools', 'practice', 'flashcards'],
        color: 'orange',
        icon: 'fa-comments',
        whatItDoes: 'Spanish grammar lessons, conjugation drills, audio pronunciation, and vocabulary quizzes.',
        howItHelps: 'Strengthens Spanish B listening, grammar accuracy, and Individual Oral fluency.'
    },
    {
        id: 'duolingo',
        name: 'Duolingo',
        url: 'https://www.duolingo.com',
        programmes: ['myp', 'dp', 'cp'],
        levels: ['sl'],
        subjects: ['lang_b'],
        goals: ['practice', 'flashcards'],
        color: 'green',
        icon: 'fa-globe-americas',
        whatItDoes: 'Gamified daily vocabulary, reading, and listening exercises across 30+ languages.',
        howItHelps: 'Keeps Language Acquisition daily practice consistent between formal IB classes.'
    },
    {
        id: 'student-art-guide',
        name: 'The Student Art Guide',
        url: 'https://www.studentartguide.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['arts'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'purple',
        icon: 'fa-palette',
        whatItDoes: 'Exemplars and guides for IB Visual Arts Process Portfolios, Comparative Studies, and exhibitions.',
        howItHelps: 'Shows how top-scoring students document artistic research, media experiments, and reflection.'
    },
    {
        id: 'tate-art-terms',
        name: 'Tate Art & Artists',
        url: 'https://www.tate.org.uk/art',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['arts', 'tok'],
        goals: ['notes', 'ia_ee_tok'],
        color: 'red',
        icon: 'fa-paint-brush',
        whatItDoes: 'Curated art movement glossaries, artist biographies, and high-resolution artwork analyses.',
        howItHelps: 'Provides credible art-historical context for IB Visual Arts Comparative Studies.'
    },
    {
        id: 'quizlet',
        name: 'Quizlet',
        url: 'https://quizlet.com',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['biology', 'chemistry', 'psychology', 'economics', 'business', 'history', 'lang_b', 'ess'],
        goals: ['flashcards', 'practice'],
        color: 'blue',
        icon: 'fa-layer-group',
        whatItDoes: 'Flashcard sets, matching games, and active-recall tests shared by IB students worldwide.',
        howItHelps: 'Ideal for memorizing IB terminology, case studies, definitions, and foreign vocabulary.'
    },
    {
        id: 'ankiweb',
        name: 'Anki (Spaced Repetition)',
        url: 'https://apps.ankiweb.net',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['biology', 'chemistry', 'psychology', 'history', 'lang_b', 'ess'],
        goals: ['flashcards', 'tools'],
        color: 'blue',
        icon: 'fa-clone',
        whatItDoes: 'Spaced-repetition flashcard system that schedules reviews right before you forget.',
        howItHelps: 'Maximizes long-term retention across heavy content subjects like HL Biology and History.'
    },
    {
        id: 'seneca-learning',
        name: 'Seneca Learning',
        url: 'https://senecalearning.com',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['biology', 'chemistry', 'physics', 'math_aa', 'economics', 'psychology', 'history'],
        goals: ['practice', 'notes', 'flashcards'],
        color: 'purple',
        icon: 'fa-brain',
        whatItDoes: 'Adaptive micro-learning quizzes and summary cards tailored to exam boards including IB.',
        howItHelps: 'Turns passive reading into fast, interactive recall sessions.'
    },
    {
        id: 'crash-course',
        name: 'CrashCourse',
        url: 'https://thecrashcourse.com',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['history', 'biology', 'chemistry', 'physics', 'economics', 'psychology', 'cs', 'english_a'],
        goals: ['videos'],
        color: 'red',
        icon: 'fa-play-circle',
        whatItDoes: 'Fast-paced, engaging educational video series covering humanities and sciences.',
        howItHelps: 'Gives a clear big-picture overview before diving into detailed IB textbook chapters.'
    },
    {
        id: 'mit-ocw',
        name: 'MIT OpenCourseWare',
        url: 'https://ocw.mit.edu',
        programmes: ['dp'],
        levels: ['hl'],
        subjects: ['math_aa', 'physics', 'chemistry', 'cs', 'economics', 'ee'],
        goals: ['videos', 'notes', 'ia_ee_tok'],
        color: 'red',
        icon: 'fa-university',
        whatItDoes: 'Free university lecture notes, problem sets, and video courses from MIT.',
        howItHelps: 'Great extension material for ambitious HL students and STEM Extended Essays.'
    },
    {
        id: 'brilliant',
        name: 'Brilliant',
        url: 'https://brilliant.org',
        programmes: ['dp', 'myp'],
        levels: ['hl', 'sl'],
        subjects: ['math_aa', 'math_ai', 'physics', 'cs'],
        goals: ['practice', 'tools'],
        color: 'green',
        icon: 'fa-puzzle-piece',
        whatItDoes: 'Interactive visual puzzles and guided courses in math, logic, science, and computing.',
        howItHelps: 'Trains creative problem-solving skills needed for unfamiliar IB exam questions.'
    },
    {
        id: 'managebac-blog',
        name: 'ManageBac IB Resources',
        url: 'https://www.managebac.com/resources',
        programmes: ['dp', 'myp', 'cp'],
        levels: ['hl', 'sl'],
        subjects: ['cas', 'ee', 'tok'],
        goals: ['ia_ee_tok', 'notes'],
        color: 'blue',
        icon: 'fa-tasks',
        whatItDoes: 'Guides on IB CAS reflections, Extended Essay milestones, and DP core planning.',
        howItHelps: 'Helps you organize CAS learning outcomes, supervisor check-ins, and IB deadlines.'
    }
];

function normalizeIBSettings() {
    if (!settings.ibPreferences || typeof settings.ibPreferences !== 'object') {
        settings.ibPreferences = { ...DEFAULT_IB_PREFERENCES };
    } else {
        settings.ibPreferences = {
            programme: settings.ibPreferences.programme || 'all',
            level: settings.ibPreferences.level || 'all',
            subjects: Array.isArray(settings.ibPreferences.subjects) ? settings.ibPreferences.subjects : [],
            goals: Array.isArray(settings.ibPreferences.goals) ? settings.ibPreferences.goals : []
        };
    }

    const currentWeek = getIBWeekStartDate();
    if (!settings.ibWeeklyQuota || settings.ibWeeklyQuota.weekStart !== currentWeek) {
        settings.ibWeeklyQuota = {
            weekStart: currentWeek,
            suggestedIds: []
        };
    } else if (!Array.isArray(settings.ibWeeklyQuota.suggestedIds)) {
        settings.ibWeeklyQuota.suggestedIds = [];
    }
}

function getIBWeekStartDate() {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun, 1 = Mon, ...
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(now.getFullYear(), now.getMonth(), diff);
    const y = monday.getFullYear();
    const m = String(monday.getMonth() + 1).padStart(2, '0');
    const d = String(monday.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getLocalizedIBSiteCopy(site) {
    const lang = (settings && settings.language) || 'en';
    const localized = (typeof IB_WEBSITE_TRANSLATIONS !== 'undefined' && IB_WEBSITE_TRANSLATIONS[lang] && IB_WEBSITE_TRANSLATIONS[lang][site.id]) || null;
    return {
        whatItDoes: (localized && localized.whatItDoes) || site.whatItDoes,
        howItHelps: (localized && localized.howItHelps) || site.howItHelps
    };
}

function scoreIBWebsite(site, prefs, query) {
    let score = 0;
    const q = (query || '').trim().toLowerCase();

    // Programme match
    if (prefs.programme !== 'all') {
        if (site.programmes.includes(prefs.programme)) {
            score += 20;
        } else {
            score -= 15;
        }
    }

    // Level match
    if (prefs.level !== 'all') {
        if (site.levels.includes(prefs.level)) {
            score += 10;
        } else {
            score -= 5;
        }
    }

    // Subject matches
    if (prefs.subjects.length > 0) {
        const subjectMatches = site.subjects.filter(s => prefs.subjects.includes(s)).length;
        if (subjectMatches > 0) {
            score += subjectMatches * 30;
        } else {
            score -= 10;
        }
    }

    // Goal matches
    if (prefs.goals.length > 0) {
        const goalMatches = site.goals.filter(g => prefs.goals.includes(g)).length;
        score += goalMatches * 15;
    }

    // Search query matching (against name, English + localized descriptions, and localized subject/goal labels)
    if (q) {
        const copy = getLocalizedIBSiteCopy(site);
        const subjectLabels = site.subjects.map(id => {
            const opt = IB_SUBJECT_OPTIONS.find(o => o.id === id);
            return opt ? `${id} ${t(opt.labelKey)}` : id;
        }).join(' ');
        const goalLabels = site.goals.map(id => {
            const opt = IB_GOAL_OPTIONS.find(o => o.id === id);
            return opt ? `${id} ${t(opt.labelKey)}` : id;
        }).join(' ');

        const haystack = `${site.name} ${site.whatItDoes} ${site.howItHelps} ${copy.whatItDoes} ${copy.howItHelps} ${subjectLabels} ${goalLabels} ${site.programmes.join(' ')}`.toLowerCase();
        if (!haystack.includes(q)) {
            return { matchesQuery: false, score: -999 };
        }
        if (site.name.toLowerCase().includes(q)) {
            score += 40;
        }
        score += 25;
    }

    return { matchesQuery: true, score };
}

function getRankedIBWebsites(query = '') {
    normalizeIBSettings();
    const prefs = settings.ibPreferences;

    return IB_WEBSITES
        .map(site => {
            const { matchesQuery, score } = scoreIBWebsite(site, prefs, query);
            return { site, matchesQuery, score };
        })
        .filter(item => item.matchesQuery)
        .sort((a, b) => b.score - a.score)
        .map(item => item.site);
}
