import { LangCode } from '../types/sat';

export interface DesmosHack {
  id: string;
  domain: string;
  title: Record<LangCode, string>;
  summary: Record<LangCode, string>;
  howTo: Record<LangCode, string>;
  expressions: Array<{ id: string; latex: string; color?: string }>;
}

export const DESMOS_HACKS: DesmosHack[] = [
  {
    id: 'system_intersection',
    domain: 'Algebra',
    title: {
      kaa: '1. Teńlemeler sistemasın kesilisiw arqalı tabıw',
      uz: '1. Tenglamalar tizimini kesishish orqali topish',
      ru: '1. Решение систем уравнений через точку пересечения',
    },
    summary: {
      kaa: 'Eki sızıqlı yamasa sızıqlı-kvadrat teńlemeni jazıń hám kúlreń kesilisiw noqatına basıń.',
      uz: 'Ikki chiziqli yoki chiziqli-kvadrat tenglamani yozing va kulrang kesishish nuqtasiga bosing.',
      ru: 'Введите оба уравнения и нажмите на серую точку их пересечения — Desmos сразу даст (x, y).',
    },
    howTo: {
      kaa: '2x + 3y = 12 hám y = x - 1 teńlemelerin Desmosqa kirgizip, kesilisiw noqatı (3, 2) ekenin 3 sekundta kóriń.',
      uz: '2x + 3y = 12 va y = x - 1 tenglamalarini kiriting va kesishish nuqtasi (3, 2) ekanini 3 soniyada koʻring.',
      ru: 'Введите 2x + 3y = 12 и y = x - 1 — точка пересечения (3, 2) появится автоматически.',
    },
    expressions: [
      { id: 'sys1', latex: '2x + 3y = 12', color: '#1D4ED8' },
      { id: 'sys2', latex: 'y = x - 1', color: '#DC2626' },
      { id: 'sys3', latex: '(3, 2)', color: '#0F172A' },
    ],
  },
  {
    id: 'quadratic_vertex_roots',
    domain: 'Advanced Math',
    title: {
      kaa: '2. Parabola tóbesi (Vertex) hám x-kesilisiwler',
      uz: '2. Parabola uchi (Vertex) va x-kesishishlar',
      ru: '2. Вершина параболы (Vertex) и корни уравнения',
    },
    summary: {
      kaa: 'Kvadrat funkciyanıń minimum/maksimum mánisin hám túbirlerin bir basıwda tabıw.',
      uz: 'Kvadrat funksiyaning minimum/maksimum qiymati va ildizlarini bir bosishda topish.',
      ru: 'Находите минимум, максимум и корни квадратного трёхчлена одним кликом по графику.',
    },
    howTo: {
      kaa: 'y = x^2 - 6x + 5 jazıń: Desmos tóbe noqatın (3, -4) hám túbirlerin (1, 0), (5, 0) avtomat belgileydi.',
      uz: 'y = x^2 - 6x + 5 yozing: Desmos uch nuqtasini (3, -4) va ildizlarni (1, 0), (5, 0) avtomatik koʻrsatadi.',
      ru: 'Введите y = x^2 - 6x + 5: вершина (3, -4) и корни (1, 0), (5, 0) подсвечиваются автоматически.',
    },
    expressions: [
      { id: 'quad1', latex: 'y = x^2 - 6x + 5', color: '#1D4ED8' },
      { id: 'quad2', latex: '(3, -4)', color: '#15803D' },
    ],
  },
  {
    id: 'parameter_slider_k',
    domain: 'Algebra / Advanced Math',
    title: {
      kaa: '3. Belgisiz k parametri ushın Slider qollanıw',
      uz: '3. Nomaʼlum k parametri uchun Slider qoʻllash',
      ru: '3. Поиск неизвестного параметра k с помощью слайдера',
    },
    summary: {
      kaa: '«No solution» yamasa «Exactly one solution» sorawlarında k sliderin jıljıtıp dál mánisin tabıń.',
      uz: '«No solution» yoki «Exactly one solution» savollarida k slayderini siljitib aniq qiymatni toping.',
      ru: 'В задачах на отсутствие или единственность решений двигайте слайдер k, пока графики не коснутся.',
    },
    howTo: {
      kaa: 'y = x^2 - 4x + k hám y = 0 teńlemelerinde k = 4 bolǵanda parabola x-óqine dál bir noqatta tiyedi.',
      uz: 'y = x^2 - 4x + k va y = 0 tenglamalarida k = 4 boʻlganda parabola x-oʻqiga bitta nuqtada urinadi.',
      ru: 'Для y = x^2 - 4x + k при k = 4 парабола касается оси x ровно в одной точке.',
    },
    expressions: [
      { id: 'sl1', latex: 'y = x^2 - 4x + k', color: '#1D4ED8' },
      { id: 'sl2', latex: 'k = 4' },
    ],
  },
  {
    id: 'linear_regression_tilde',
    domain: 'Problem-Solving & Data',
    title: {
      kaa: '4. Regressiya (~) arqalı teńleme dúziw',
      uz: '4. Regressiya (~) orqali tenglama tuzish',
      ru: '4. Подбор уравнения по точкам через регрессию (~)',
    },
    summary: {
      kaa: 'Eki noqat berilgende qol menen slope esaplamay, y_1 ~ m x_1 + b arqalı m hám b ni dárhal tabıń.',
      uz: 'Ikki nuqta berilganda qoʻlda slope hisoblamay, y_1 ~ m x_1 + b orqali m va b ni darhol toping.',
      ru: 'Вместо ручного расчёта углового коэффициента используйте регрессию y_1 ~ m x_1 + b.',
    },
    howTo: {
      kaa: 'x_1 = [2, 6], y_1 = [5, 17] hám y_1 ~ m x_1 + b jazsańız, Desmos m = 3 hám b = -1 ekenin kórsetedi.',
      uz: 'x_1 = [2, 6], y_1 = [5, 17] va y_1 ~ m x_1 + b yozsangiz, Desmos m = 3 va b = -1 ni koʻrsatadi.',
      ru: 'Задайте списки x_1 = [2, 6], y_1 = [5, 17] и y_1 ~ m x_1 + b — получите точные m = 3 и b = -1.',
    },
    expressions: [
      { id: 'reg1', latex: 'x_1 = [2, 6]' },
      { id: 'reg2', latex: 'y_1 = [5, 17]' },
      { id: 'reg3', latex: 'y_1 \\sim m x_1 + b', color: '#1D4ED8' },
    ],
  },
  {
    id: 'circle_equation',
    domain: 'Geometry & Trigonometry',
    title: {
      kaa: '5. Sheńber orayı hám radiusın vizual kóriw',
      uz: '5. Aylana markazi va radiusini vizual koʻrish',
      ru: '5. Определение центра и радиуса окружности',
    },
    summary: {
      kaa: 'Ulıwma kórinistegi sheńber teńlemesin tolıq kvadratqa keltirmey-aq Desmosta sızıń.',
      uz: 'Umumiy koʻrinishdagi aylana tenglamasini toʻla kvadratga keltirmasdan Desmosda chizing.',
      ru: 'Не выделяйте полный квадрат вручную — введите уравнение окружности целиком в Desmos.',
    },
    howTo: {
      kaa: 'x^2 - 6x + y^2 + 4y = 12 jazıń: sheńber orayı (3, -2) hám radiusı 5 ekenin grafikten anıq kóresiz.',
      uz: 'x^2 - 6x + y^2 + 4y = 12 yozing: markazi (3, -2) va radiusi 5 ekanini grafikdan aniq koʻrasiz.',
      ru: 'Введите x^2 - 6x + y^2 + 4y = 12: центр (3, -2) и крайние точки покажут радиус r = 5.',
    },
    expressions: [
      { id: 'cir1', latex: 'x^2 - 6x + y^2 + 4y = 12', color: '#1D4ED8' },
      { id: 'cir2', latex: '(3, -2)', color: '#DC2626' },
    ],
  },
  {
    id: 'inequalities_region',
    domain: 'Algebra',
    title: {
      kaa: '6. Teńsizlikler sisteması hám sheshim aymaǵı',
      uz: '6. Tengsizliklar tizimi va yechim sohasi',
      ru: '6. Системы неравенств и область решений',
    },
    summary: {
      kaa: 'Eki boyalǵan aymaqtıń ústine túsken bólimin kórip, qaysı noqat sheshim ekenin dárhal tekseriń.',
      uz: 'Ikki boʻyalgan sohaning kesishmasini koʻrib, qaysi nuqta yechim ekanini darhol tekshiring.',
      ru: 'Наложение закрашенных областей сразу показывает, какая точка из вариантов удовлетворяет системе.',
    },
    howTo: {
      kaa: 'y > 2x - 1 hám y <= -x + 5 jazıp, berilgen variant noqatın (mısalı (1, 3)) qosıp tekseriń.',
      uz: 'y > 2x - 1 va y <= -x + 5 yozib, variant nuqtasini (masalan (1, 3)) kiritib tekshiring.',
      ru: 'Введите y > 2x - 1 и y <= -x + 5, затем проверьте точку (1, 3) в двойной закрашенной зоне.',
    },
    expressions: [
      { id: 'inq1', latex: 'y > 2x - 1', color: '#1D4ED8' },
      { id: 'inq2', latex: 'y \\le -x + 5', color: '#15803D' },
      { id: 'inq3', latex: '(1, 3)', color: '#0F172A' },
    ],
  },
];
