export type TagDataType = 'BOOL' | 'INT' | 'REAL';
export type TagType = 'I' | 'Q' | 'M';

export interface TagDef {
  name: string;
  type: TagType;
  dataType: TagDataType;
  initial: boolean | number;
  label: string;
}

export interface ContactDef {
  tag: string;
  type: 'NO' | 'NC'; // Normally Open / Normally Closed
  label?: string;
}

export interface CoilDef {
  tag: string;
  type: 'COIL' | 'SET' | 'RESET';
  label?: string;
}

export interface RungDef {
  id: string;
  label: string;
  contacts: ContactDef[];
  coil: CoilDef;
}

export type HmiDisplayType = 'value' | 'indicator' | 'bar';

export interface HmiDisplayDef {
  type: HmiDisplayType;
  label: string;
  tag: string;
  unit?: string;
  min?: number;
  max?: number;
  colorTrue?: string;
  colorFalse?: string;
}

export type HmiButtonType = 'start' | 'stop' | 'toggle' | 'momentary';

export interface HmiButtonDef {
  type: HmiButtonType;
  label: string;
  action: string;
  tag?: string;
}

export interface HmiSliderDef {
  type: 'slider';
  label: string;
  tag: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export type VizType =
  | 'conveyor'
  | 'tank-dual-pump'
  | 'temperature'
  | 'tank-fill-mix-drain'
  | 'bottle-conveyor'
  | 'pressure-compressor'
  | 'dual-tank-transfer'
  | 'auto-door';

export interface TaskSimConfig {
  id: number;
  title: string;
  slug: string;
  condition: string;
  algorithm: string[];
  elements: string[];
  plcLogic: string;
  tags: TagDef[];
  ladderRungs: RungDef[];
  hmiDisplays: HmiDisplayDef[];
  hmiButtons: HmiButtonDef[];
  hmiSliders: HmiSliderDef[];
  vizType: VizType;
}

export const tasksData: TaskSimConfig[] = [
  {
    id: 1,
    title: 'Konveyer və sensor nəzarəti',
    slug: 'konveyer-sensor-nezareti',
    condition: 'Konveyer işləyir. Sensor məhsulu görən kimi 2 saniyə sonra konveyer dayansın, 5 saniyə sonra yenidən işə düşsün, 10 məhsul keçdikdən sonra sistem tam dayansın.',
    algorithm: [
      'Start düyməsi ilə konveyer motoru işə düşür (öz-saxlama).',
      'Sensor məhsulu aşkar etdikdə TON zamanlayıcı 2 saniyəlik gecikmə üçün başladılır.',
      '2 saniyə dolduqda konveyer dayandırılır.',
      'İkinci TON 5 saniyəlik gecikmə üçün başladılır, dolduqda konveyer yenidən işə düşür.',
      'Hər məhsul irəli sayıcı (CTU) ilə sayılır.',
      'Sayıcı 10-a çatdıqda sistem tam dayandırılır.'
    ],
    elements: [
      'Start düyməsi', 'Məhsul sensoru', 'TON zamanlayıcı (2s və 5s)', 'İrəli sayıcı CTU (PV=10)', 'Konveyer motoru (Q)'
    ],
    plcLogic: 'Start → motor Set (öz-saxlama). Sensor "1" → TON(2s); dolduqda motor kəsilir, sonra TON(5s) → motor yenidən qoşulur. Hər sensor impulsu CU-nu artırır; göstərici >=10 olduqda motor Reset olunur və sistem tam dayanır.',
    tags: [
      { name: 'SENSOR', type: 'I', dataType: 'BOOL', initial: false, label: 'Məhsul Sensoru' },
      { name: 'CONVEYOR_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Konveyer Motoru' },
      { name: 'COUNT', type: 'M', dataType: 'INT', initial: 0, label: 'Məhsul Sayı' },
      { name: 'SYS_STOP', type: 'M', dataType: 'BOOL', initial: false, label: 'Sistem Dayanması' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Konveyeri İşə Sal',
        contacts: [{ tag: 'SYS_STOP', type: 'NC' }],
        coil: { tag: 'CONVEYOR_RUN', type: 'SET' }
      },
      {
        id: 'rung-2', label: 'Sensor və Dayanma Gecikməsi (TON 2s)',
        contacts: [{ tag: 'SENSOR', type: 'NO' }],
        coil: { tag: 'CONVEYOR_RUN', type: 'RESET', label: '2s Gecikmə' }
      },
      {
        id: 'rung-3', label: '10 Məhsuldan Sonra Dayanma',
        contacts: [{ tag: 'COUNT', type: 'NO', label: '>= 10' }],
        coil: { tag: 'SYS_STOP', type: 'SET' }
      }
    ],
    hmiDisplays: [
      { type: 'indicator', label: 'Konveyer', tag: 'CONVEYOR_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Sensor', tag: 'SENSOR', colorTrue: '#f59e0b', colorFalse: '#475569' },
      { type: 'value', label: 'Say', tag: 'COUNT' },
      { type: 'indicator', label: 'Sistem Stop', tag: 'SYS_STOP', colorTrue: '#ef4444', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' }
    ],
    hmiSliders: [],
    vizType: 'conveyor'
  },
  {
    id: 2,
    title: 'Çən səviyyəsi və 2 nasoslu növbələmə',
    slug: 'cen-seviyyesi-nasos-novbeleme',
    condition: 'Çəndə səviyyə LOW olarsa nasoslar işə düşsün. 2 nasos var, hər dəfə daha az işləyən nasos seçilsin. Biri nasazdırsa digəri avtomatik işləsin. Səviyyə HIGH olarsa nasoslar dayansın.',
    algorithm: [
      'LOW sensor siqnalı verdikdə proses başlayır.',
      'Set/Reset ilə nasos işə salınır.',
      'Növbələmə üçün merker biti hər işə düşmədə dəyişdirilir.',
      'Nasazlıq siqnalı varsa qarşılıqlı bloklama ilə işləyən nasos bloklanır.',
      'HIGH olduqda hər iki nasos Reset olunur.'
    ],
    elements: ['LOW və HIGH səviyyə sensorları', 'Nasos 1, Nasos 2', 'Set/Reset (SR/RS triggeri)', 'Qarşılıqlı bloklama'],
    plcLogic: 'LOW="1" → uyğun nasos Set. Növbələmə merkeri hər işə düşmədə tərsinə çevrilir. HIGH="1" → hər iki nasos Reset.',
    tags: [
      { name: 'LEVEL', type: 'I', dataType: 'REAL', initial: 50, label: 'Səviyyə' },
      { name: 'LOW_LIMIT', type: 'M', dataType: 'BOOL', initial: false, label: 'LOW Sensor' },
      { name: 'HIGH_LIMIT', type: 'M', dataType: 'BOOL', initial: false, label: 'HIGH Sensor' },
      { name: 'PUMP1_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Nasos 1' },
      { name: 'PUMP2_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Nasos 2' },
      { name: 'PUMP1_FAULT', type: 'I', dataType: 'BOOL', initial: false, label: 'Nasos 1 Nasaz' },
      { name: 'PUMP2_FAULT', type: 'I', dataType: 'BOOL', initial: false, label: 'Nasos 2 Nasaz' },
      { name: 'SELECT_BIT', type: 'M', dataType: 'BOOL', initial: false, label: 'Növbələmə Seçimi' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Nasos 1 İşə Sal (LOW & !Fault1 & !Select)',
        contacts: [{ tag: 'LOW_LIMIT', type: 'NO' }, { tag: 'PUMP1_FAULT', type: 'NC' }, { tag: 'SELECT_BIT', type: 'NC' }],
        coil: { tag: 'PUMP1_RUN', type: 'SET' }
      },
      {
        id: 'rung-2', label: 'Nasos 2 İşə Sal (LOW & !Fault2 & Select)',
        contacts: [{ tag: 'LOW_LIMIT', type: 'NO' }, { tag: 'PUMP2_FAULT', type: 'NC' }, { tag: 'SELECT_BIT', type: 'NO' }],
        coil: { tag: 'PUMP2_RUN', type: 'SET' }
      },
      {
        id: 'rung-3', label: 'Nasosları Dayandır (HIGH)',
        contacts: [{ tag: 'HIGH_LIMIT', type: 'NO' }],
        coil: { tag: 'PUMP1_RUN', type: 'RESET' } // Simplified
      }
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Səviyyə', tag: 'LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'indicator', label: 'Nasos 1', tag: 'PUMP1_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Nasos 2', tag: 'PUMP2_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'N1 Nasaz', tag: 'PUMP1_FAULT', colorTrue: '#ef4444', colorFalse: '#475569' },
      { type: 'indicator', label: 'N2 Nasaz', tag: 'PUMP2_FAULT', colorTrue: '#ef4444', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' },
      { type: 'toggle', label: 'N1 XƏTA', action: 'toggleTag', tag: 'PUMP1_FAULT' },
      { type: 'toggle', label: 'N2 XƏTA', action: 'toggleTag', tag: 'PUMP2_FAULT' }
    ],
    hmiSliders: [
      { type: 'slider', label: 'Çıxış (Drain)', tag: 'DRAIN_RATE', min: 0, max: 100, step: 1, unit: '%' }
    ],
    vizType: 'tank-dual-pump'
  },
  {
    id: 3,
    title: 'Temperatur nəzarəti, fan və alarm',
    slug: 'temperatur-fan-alarm',
    condition: 'Temperatur >30°C → fan işə düşsün. <25°C → fan dayansın. >50°C → alarm aktivləşsin. Sensor nasazlığı aşkar edilsin.',
    algorithm: [
      'Temperatur analoq sensorla oxunur.',
      '>30°C olduqda fan Set olunur.',
      '<25°C olduqda fan Reset olunur (histerezis).',
      '>50°C olduqda alarm aktivləşir.',
      'Dəyər 0 və ya max olduqda nasazlıq siqnalı verilir.'
    ],
    elements: ['Analoq temperatur sensoru', 'Fan motoru (Q)', 'Alarm (Q)', 'Müqayisə əmrləri'],
    plcLogic: '>30 → fan Set; <25 → fan Reset. >50 → alarm "1". OUT_RANGE (0 və ya max) → nasazlıq.',
    tags: [
      { name: 'TEMP', type: 'I', dataType: 'REAL', initial: 20, label: 'Temperatur (°C)' },
      { name: 'FAN_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Fan Motoru' },
      { name: 'ALARM_HIGH', type: 'Q', dataType: 'BOOL', initial: false, label: 'Yüksək Temp Alarmı' },
      { name: 'SENSOR_FAULT', type: 'M', dataType: 'BOOL', initial: false, label: 'Sensor Xətası' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Fan Set (>30°C)',
        contacts: [{ tag: 'TEMP', type: 'NO', label: '> 30' }],
        coil: { tag: 'FAN_RUN', type: 'SET' }
      },
      {
        id: 'rung-2', label: 'Fan Reset (<25°C)',
        contacts: [{ tag: 'TEMP', type: 'NO', label: '< 25' }],
        coil: { tag: 'FAN_RUN', type: 'RESET' }
      },
      {
        id: 'rung-3', label: 'Alarm (>50°C)',
        contacts: [{ tag: 'TEMP', type: 'NO', label: '> 50' }],
        coil: { tag: 'ALARM_HIGH', type: 'COIL' }
      }
    ],
    hmiDisplays: [
      { type: 'value', label: 'Temp', tag: 'TEMP', unit: '°C' },
      { type: 'indicator', label: 'Fan', tag: 'FAN_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Alarm', tag: 'ALARM_HIGH', colorTrue: '#ef4444', colorFalse: '#475569' },
      { type: 'indicator', label: 'Sensor Xəta', tag: 'SENSOR_FAULT', colorTrue: '#ef4444', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' }
    ],
    hmiSliders: [
      { type: 'slider', label: 'Temperatur (°C)', tag: 'TEMP', min: -10, max: 110, step: 1, unit: '°C' }
    ],
    vizType: 'temperature'
  },
  {
    id: 4,
    title: 'Tank doldurma, qarışdırma və boşaltma',
    slug: 'tank-doldurma-qarisdirma-bosaltma',
    condition: 'Tank boşdursa doldurma başlasın. Dolanda qarışdırıcı 10 saniyə işləsin. Temp >40°C → motor dayansın+alarm. Qarışdırma bitdikdən sonra boşaltma.',
    algorithm: [
      'Start & LOW → doldurma klapanı Set.',
      'HIGH → doldurma Reset, qarışdırıcı Set.',
      'Qarışdırıcı TON(10s) başladı.',
      'Temp >40°C → qarışdırıcı Reset, alarm.',
      'TON dolduqda → qarışdırıcı Reset, boşaltma Set.',
      'LOW → boşaltma Reset.'
    ],
    elements: ['LOW/HIGH sensorlar', 'Doldurma klapanı', 'Boşaltma klapanı', 'Qarışdırıcı motor', 'TON (10s)'],
    plcLogic: 'Ardıcıl state machine: Doldurma → Qarışdırma → Boşaltma. Temp limit aşarsa qarışdırıcı dayanır.',
    tags: [
      { name: 'LEVEL', type: 'I', dataType: 'REAL', initial: 0, label: 'Səviyyə' },
      { name: 'TEMP', type: 'I', dataType: 'REAL', initial: 20, label: 'Temperatur' },
      { name: 'FILL_VALVE', type: 'Q', dataType: 'BOOL', initial: false, label: 'Doldurma' },
      { name: 'DRAIN_VALVE', type: 'Q', dataType: 'BOOL', initial: false, label: 'Boşaltma' },
      { name: 'MIXER_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Qarışdırıcı' },
      { name: 'ALARM', type: 'Q', dataType: 'BOOL', initial: false, label: 'Temp Alarm' },
      { name: 'PHASE', type: 'M', dataType: 'INT', initial: 0, label: 'Faza' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Doldurma',
        contacts: [{ tag: 'PHASE', type: 'NO', label: '== 1' }],
        coil: { tag: 'FILL_VALVE', type: 'COIL' }
      },
      {
        id: 'rung-2', label: 'Qarışdırma',
        contacts: [{ tag: 'PHASE', type: 'NO', label: '== 2' }],
        coil: { tag: 'MIXER_RUN', type: 'COIL' }
      },
      {
        id: 'rung-3', label: 'Boşaltma',
        contacts: [{ tag: 'PHASE', type: 'NO', label: '== 3' }],
        coil: { tag: 'DRAIN_VALVE', type: 'COIL' }
      }
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Səviyyə', tag: 'LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'indicator', label: 'Doldurma', tag: 'FILL_VALVE', colorTrue: '#3b82f6', colorFalse: '#475569' },
      { type: 'indicator', label: 'Qarışdırıcı', tag: 'MIXER_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Boşaltma', tag: 'DRAIN_VALVE', colorTrue: '#f59e0b', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' }
    ],
    hmiSliders: [
      { type: 'slider', label: 'Temperatur (°C)', tag: 'TEMP', min: 10, max: 80, step: 1, unit: '°C' }
    ],
    vizType: 'tank-fill-mix-drain'
  },
  {
    id: 5,
    title: 'Butulka doldurma və pauza rejimi',
    slug: 'butulka-doldurma-pauza',
    condition: 'Sensor butulkanı aşkar edir → konveyer dayanır. Doldurma 3 saniyə açılır. Konveyer davam edir. 15 butulkadan sonra pauza.',
    algorithm: [
      'Start → konveyer işə düşür.',
      'Sensor butulkanı gördükdə konveyer Reset.',
      'Klapan Set, TON(3s) başladı.',
      'TON bitdikdə klapan Reset, konveyer Set.',
      'CTU 15-ə çatdıqda sistem pauzaya keçir.'
    ],
    elements: ['Butulka sensoru', 'Konveyer motoru', 'Doldurma klapanı', 'TON(3s)', 'CTU(15)'],
    plcLogic: 'Klapan və konveyer qarşılıqlı bloklama ilə işləyir. Butulka yoxdursa doldurma yoxdur.',
    tags: [
      { name: 'SENSOR', type: 'I', dataType: 'BOOL', initial: false, label: 'Sensor' },
      { name: 'CONVEYOR_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Konveyer' },
      { name: 'FILL_VALVE', type: 'Q', dataType: 'BOOL', initial: false, label: 'Klapan' },
      { name: 'COUNT', type: 'M', dataType: 'INT', initial: 0, label: 'Butulka Sayı' },
      { name: 'PAUSE', type: 'M', dataType: 'BOOL', initial: false, label: 'Pauza' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Konveyer İdarəetməsi',
        contacts: [{ tag: 'SENSOR', type: 'NC' }, { tag: 'PAUSE', type: 'NC' }],
        coil: { tag: 'CONVEYOR_RUN', type: 'COIL' }
      },
      {
        id: 'rung-2', label: 'Doldurma',
        contacts: [{ tag: 'SENSOR', type: 'NO' }],
        coil: { tag: 'FILL_VALVE', type: 'COIL' }
      }
    ],
    hmiDisplays: [
      { type: 'indicator', label: 'Konveyer', tag: 'CONVEYOR_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Klapan', tag: 'FILL_VALVE', colorTrue: '#3b82f6', colorFalse: '#475569' },
      { type: 'value', label: 'Say', tag: 'COUNT' },
      { type: 'indicator', label: 'Pauza', tag: 'PAUSE', colorTrue: '#f59e0b', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' }
    ],
    hmiSliders: [],
    vizType: 'bottle-conveyor'
  },
  {
    id: 6,
    title: 'Təzyiq nəzarəti və kompressor idarəetməsi',
    slug: 'tezyiq-kompressor-nezareti',
    condition: 'Təzyiq <5 bar → kompressor Set. >8 bar → Reset. Max 20s işləyə bilər, 5s istirahət. Təzyiq artmırsa → fault.',
    algorithm: [
      'Təzyiq <5 bar olduqda kompressor Set olunur.',
      'Təzyiq >8 bar olduqda kompressor Reset.',
      'Kompressor TON(20s) maksimum vaxtını izləyir.',
      'Limit dolarsa, TON(5s) istirahət rejiminə keçir.',
      'Müəyyən vaxtda təzyiq artmazsa sızma xətası (FAULT) verilir.'
    ],
    elements: ['Analoq təzyiq sensoru', 'Kompressor (Q)', 'TON(20s iş, 5s istirahət)', 'Fault lampası'],
    plcLogic: '<5 → COMP Set; >8 → COMP Reset. 20s bitəndə məcburi dayanma və 5s gözləmə.',
    tags: [
      { name: 'PRESSURE', type: 'I', dataType: 'REAL', initial: 4, label: 'Təzyiq (bar)' },
      { name: 'COMP_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Kompressor' },
      { name: 'FAULT', type: 'Q', dataType: 'BOOL', initial: false, label: 'Xəta (Sızma)' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Kompressor Set (<5 bar)',
        contacts: [{ tag: 'PRESSURE', type: 'NO', label: '< 5' }, { tag: 'FAULT', type: 'NC' }],
        coil: { tag: 'COMP_RUN', type: 'SET' }
      },
      {
        id: 'rung-2', label: 'Kompressor Reset (>8 bar)',
        contacts: [{ tag: 'PRESSURE', type: 'NO', label: '> 8' }],
        coil: { tag: 'COMP_RUN', type: 'RESET' }
      }
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Təzyiq', tag: 'PRESSURE', unit: 'bar', min: 0, max: 12 },
      { type: 'indicator', label: 'Kompressor', tag: 'COMP_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Xəta', tag: 'FAULT', colorTrue: '#ef4444', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' }
    ],
    hmiSliders: [
      { type: 'slider', label: 'İstehlak (Sızma %)', tag: 'USAGE', min: 0, max: 100, step: 1, unit: '%' }
    ],
    vizType: 'pressure-compressor'
  },
  {
    id: 7,
    title: 'Tank A-dan Tank B-yə ötürmə',
    slug: 'tank-a-tank-b-oturme',
    condition: 'Tank A doludur → nasos Tank B-yə ötürür. Tank B dolduqda → nasos dayanır. Sensor ziddiyyəti → alarm.',
    algorithm: [
      'Tank A dolu AND Tank B boş → Nasos Set.',
      'Tank B dolduqda → Nasos Reset.',
      'Aynı vaxtda həm dolma, həm boşalma olmamalıdır (Qarşılıqlı bloklama).',
      'Sensor uyğunsuzluğu → Alarm Set.'
    ],
    elements: ['Tank A/B sensorları', 'Nasos', 'Məntiq "VƏ" / "YAXUD" əmrləri'],
    plcLogic: 'A_dolu & B_boş → PUMP Set. B_dolu → PUMP Reset. Sensor ziddiyyəti (məsələn boş və dolu eyni anda 1) → Alarm.',
    tags: [
      { name: 'TANK_A_LEVEL', type: 'I', dataType: 'REAL', initial: 100, label: 'Tank A Səviyyə' },
      { name: 'TANK_B_LEVEL', type: 'I', dataType: 'REAL', initial: 0, label: 'Tank B Səviyyə' },
      { name: 'PUMP_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Ötürmə Nasosu' },
      { name: 'ALARM', type: 'Q', dataType: 'BOOL', initial: false, label: 'Sensor Xətası' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Nasosu İşə Sal',
        contacts: [{ tag: 'TANK_A_LEVEL', type: 'NO', label: 'Dolu' }, { tag: 'TANK_B_LEVEL', type: 'NC', label: 'Dolu' }],
        coil: { tag: 'PUMP_RUN', type: 'SET' }
      },
      {
        id: 'rung-2', label: 'Nasosu Dayandır',
        contacts: [{ tag: 'TANK_B_LEVEL', type: 'NO', label: 'Dolu' }],
        coil: { tag: 'PUMP_RUN', type: 'RESET' }
      }
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Tank A', tag: 'TANK_A_LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'bar', label: 'Tank B', tag: 'TANK_B_LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'indicator', label: 'Nasos', tag: 'PUMP_RUN', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Alarm', tag: 'ALARM', colorTrue: '#ef4444', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'START', action: 'toggleSimulation' },
      { type: 'stop', label: 'STOP', action: 'resetSimulation' }
    ],
    hmiSliders: [
      { type: 'slider', label: 'Tank A Dolumu', tag: 'TANK_A_IN', min: 0, max: 10, step: 1 },
      { type: 'slider', label: 'Tank B Boşalması', tag: 'TANK_B_OUT', min: 0, max: 10, step: 1 }
    ],
    vizType: 'dual-tank-transfer'
  },
  {
    id: 8,
    title: 'Avtomatik qapı idarəetməsi',
    slug: 'avtomatik-qapi-idareetmesi',
    condition: 'Sensor obyekt aşkar edir → qapı açılır. 5s sonra bağlanır. Bağlanarkən sensor yenidən görsə → açılsın. Limit switch-lər.',
    algorithm: [
      'Sensor=1 → Açma motoru Set.',
      'OPEN limit çatdı → Açma Reset, TON(5s) başladı.',
      '5s dolduqda → Bağlama motoru Set.',
      'Bağlanarkən Sensor=1 → Bağlama Reset, Açma Set.',
      'CLOSE limit çatdı → Bağlama Reset.',
      'Motorlar qarşılıqlı bloklanır.'
    ],
    elements: ['Sensor', 'OPEN/CLOSE limit switch-lər', 'Açma və Bağlama motorları', 'TON(5s)'],
    plcLogic: 'Motor istiqamətləri qarşılıqlı bloklama ilə qorunur. Sensor həmişə açma əmrinə üstünlük verir.',
    tags: [
      { name: 'DOOR_POS', type: 'I', dataType: 'REAL', initial: 0, label: 'Qapı Mövqeyi %' },
      { name: 'OBJECT_SENSOR', type: 'I', dataType: 'BOOL', initial: false, label: 'Obyekt Sensoru' },
      { name: 'OPEN_MOTOR', type: 'Q', dataType: 'BOOL', initial: false, label: 'Açma Motoru' },
      { name: 'CLOSE_MOTOR', type: 'Q', dataType: 'BOOL', initial: false, label: 'Bağlama Motoru' }
    ],
    ladderRungs: [
      {
        id: 'rung-1', label: 'Açma',
        contacts: [{ tag: 'OBJECT_SENSOR', type: 'NO' }, { tag: 'CLOSE_MOTOR', type: 'NC' }],
        coil: { tag: 'OPEN_MOTOR', type: 'SET' }
      },
      {
        id: 'rung-2', label: 'Bağlama',
        contacts: [{ tag: 'OBJECT_SENSOR', type: 'NC' }, { tag: 'OPEN_MOTOR', type: 'NC' }],
        coil: { tag: 'CLOSE_MOTOR', type: 'SET' }
      }
    ],
    hmiDisplays: [
      { type: 'value', label: 'Mövqe', tag: 'DOOR_POS', unit: '%' },
      { type: 'indicator', label: 'Sensor', tag: 'OBJECT_SENSOR', colorTrue: '#f59e0b', colorFalse: '#475569' },
      { type: 'indicator', label: 'Açılır', tag: 'OPEN_MOTOR', colorTrue: '#10b981', colorFalse: '#475569' },
      { type: 'indicator', label: 'Bağlanır', tag: 'CLOSE_MOTOR', colorTrue: '#3b82f6', colorFalse: '#475569' }
    ],
    hmiButtons: [
      { type: 'start', label: 'SİSTEM ON', action: 'toggleSimulation' },
      { type: 'stop', label: 'SİSTEM OFF', action: 'resetSimulation' },
      { type: 'momentary', label: 'SENSOR TEST', action: 'toggleTag', tag: 'OBJECT_SENSOR' }
    ],
    hmiSliders: [],
    vizType: 'auto-door'
  }
];
