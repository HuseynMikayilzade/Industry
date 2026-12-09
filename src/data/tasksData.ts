export type TagDataType = 'BOOL' | 'INT' | 'REAL';
export type TagType = 'I' | 'Q' | 'M';

export interface TagDef {
  name: string;
  type: TagType;
  dataType: TagDataType;
  initial: boolean | number;
  label: string;
  /** Internal simulation tag: part of the store, not shown in Tag Monitor. */
  hidden?: boolean;
}

export interface ContactDef {
  /** Tag name, or `TIMER.Q` for a timer's done bit. */
  tag: string;
  type: 'NO' | 'NC';
  /** Comparison (`> 30`, `>= 10`, `< P1_HOURS`) or a short note (`↑`). */
  label?: string;
}

export interface CoilDef {
  tag: string;
  type: 'COIL' | 'SET' | 'RESET' | 'TON' | 'TONR' | 'CTU' | 'MOVE';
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

export type HmiButtonType = 'start' | 'stop' | 'toggle' | 'momentary' | 'pulse';

export interface HmiButtonDef {
  type: HmiButtonType;
  label: string;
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

export interface StatusDef {
  timers: { name: string; label: string }[];
  counters: { name: string; label: string }[];
  phase?: { tag: string; labels: string[] };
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
  status: StatusDef;
  vizType: VizType;
}

const OFF = '#475569';
const GREEN = '#10b981';
const RED = '#ef4444';
const AMBER = '#f59e0b';
const BLUE = '#3b82f6';

const RUN_BUTTONS: HmiButtonDef[] = [
  { type: 'start', label: 'START' },
  { type: 'stop', label: 'STOP' },
];

export const tasksData: TaskSimConfig[] = [
  {
    id: 1,
    title: 'Konveyer və sensor nəzarəti',
    slug: 'konveyer-sensor-nezareti',
    condition: 'Konveyer işləyir. Sensor məhsulu görən kimi 2 saniyə sonra konveyer dayansın, 5 saniyə sonra yenidən işə düşsün, 10 məhsul keçdikdən sonra sistem tam dayansın.',
    algorithm: [
      'Start düyməsi ilə konveyer motoru işə düşür.',
      'Sensor məhsulu aşkar etdikdə (yüksələn cəbhə) CTU sayıcısı 1 artır və TON 2s başlayır — konveyer hələ işləyir.',
      '2 saniyə dolduqda konveyer dayandırılır və TON 5s başlayır.',
      '5 saniyə dolduqda konveyer yenidən işə düşür.',
      'Sayıcı 10-a çatıbsa, 10-cu məhsulun 2s gecikməsindən sonra sistem tam dayanır (SYS_STOP).'
    ],
    elements: ['Start düyməsi', 'Məhsul sensoru', 'TON zamanlayıcı (2s və 5s)', 'İrəli sayıcı CTU (PV=10)', 'Konveyer motoru (Q)'],
    plcLogic: 'CONVEYOR_RUN = NOT SYS_STOP AND NOT T_WAIT. Sensor ↑ → T_DELAY (TON 2s). TON_2S.Q → T_WAIT (TON 5s). TON_5S.Q → T_WAIT Reset. CTU(SENSOR, PV=10); COUNT >= 10 və TON_2S.Q → SYS_STOP Set.',
    tags: [
      { name: 'SENSOR', type: 'I', dataType: 'BOOL', initial: false, label: 'Məhsul Sensoru' },
      { name: 'CONVEYOR_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Konveyer Motoru' },
      { name: 'T_DELAY', type: 'M', dataType: 'BOOL', initial: false, label: '2s Gecikmə Aktiv' },
      { name: 'T_WAIT', type: 'M', dataType: 'BOOL', initial: false, label: '5s Dayanma Aktiv' },
      { name: 'COUNT', type: 'M', dataType: 'INT', initial: 0, label: 'Məhsul Sayı' },
      { name: 'SYS_STOP', type: 'M', dataType: 'BOOL', initial: false, label: 'Sistem Dayanması' },
      { name: 'BOX_POS', type: 'M', dataType: 'REAL', initial: 35, label: 'Lent mövqeyi', hidden: true },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Konveyer motoru', contacts: [{ tag: 'SYS_STOP', type: 'NC' }, { tag: 'T_WAIT', type: 'NC' }], coil: { tag: 'CONVEYOR_RUN', type: 'COIL' } },
      { id: 'r2', label: 'Sensor → 2s gecikmə', contacts: [{ tag: 'SENSOR', type: 'NO', label: '↑' }, { tag: 'T_WAIT', type: 'NC' }], coil: { tag: 'T_DELAY', type: 'SET' } },
      { id: 'r3', label: 'TON 2s', contacts: [{ tag: 'T_DELAY', type: 'NO' }], coil: { tag: 'TON_2S', type: 'TON', label: 'PT=2s' } },
      { id: 'r4', label: '2s bitdi → konveyer dayanır (5s)', contacts: [{ tag: 'TON_2S.Q', type: 'NO' }, { tag: 'COUNT', type: 'NO', label: '< 10' }], coil: { tag: 'T_WAIT', type: 'SET' } },
      { id: 'r5', label: 'TON 5s', contacts: [{ tag: 'T_WAIT', type: 'NO' }], coil: { tag: 'TON_5S', type: 'TON', label: 'PT=5s' } },
      { id: 'r6', label: '5s bitdi → yenidən işə', contacts: [{ tag: 'TON_5S.Q', type: 'NO' }], coil: { tag: 'T_WAIT', type: 'RESET' } },
      { id: 'r7', label: 'Məhsul sayıcısı', contacts: [{ tag: 'SENSOR', type: 'NO' }], coil: { tag: 'CTU', type: 'CTU', label: 'PV=10' } },
      { id: 'r8', label: '10 məhsul → tam dayanma', contacts: [{ tag: 'COUNT', type: 'NO', label: '>= 10' }, { tag: 'TON_2S.Q', type: 'NO' }], coil: { tag: 'SYS_STOP', type: 'SET' } },
    ],
    hmiDisplays: [
      { type: 'value', label: 'Məhsul sayı', tag: 'COUNT', unit: '/ 10' },
      { type: 'indicator', label: 'Konveyer', tag: 'CONVEYOR_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'Sensor', tag: 'SENSOR', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Sistem Stop', tag: 'SYS_STOP', colorTrue: RED, colorFalse: OFF },
    ],
    hmiButtons: RUN_BUTTONS,
    hmiSliders: [],
    status: {
      timers: [{ name: 'TON_2S', label: 'TON 2s (gecikmə)' }, { name: 'TON_5S', label: 'TON 5s (dayanma)' }],
      counters: [{ name: 'CTU', label: 'CTU məhsul' }],
    },
    vizType: 'conveyor',
  },
  {
    id: 2,
    title: 'Çən səviyyəsi və 2 nasoslu növbələmə',
    slug: 'cen-seviyyesi-nasos-novbeleme',
    condition: 'Çəndə səviyyə LOW olarsa nasoslar işə düşsün. 2 nasos var, hər dəfə daha az işləyən nasos seçilsin. Biri nasazdırsa digəri avtomatik işləsin. Səviyyə HIGH olarsa nasoslar dayansın.',
    algorithm: [
      'LOW (≤20%) sensoru → tələb (DEMAND) Set olunur.',
      'Tələb başlayanda iş vaxtı (saniyə) daha az olan sağlam nasos seçilir (SELECT_BIT).',
      'İşləyən nasos nasaz olarsa seçim dərhal digər nasosa keçir (avtomatik ehtiyat).',
      'Hər iki nasos nasazdırsa ALARM verilir.',
      'HIGH (≥90%) → tələb Reset, hər iki nasos dayanır.'
    ],
    elements: ['LOW və HIGH səviyyə sensorları', 'Nasos 1, Nasos 2', 'İş vaxtı sayğacları', 'Set/Reset (SR triggeri)', 'Qarşılıqlı bloklama'],
    plcLogic: 'LOW → DEMAND Set; HIGH → DEMAND Reset. Tələb başlayanda P2_HOURS < P1_HOURS → SELECT=1. PUMP1 = DEMAND·!SELECT·!F1; PUMP2 = DEMAND·SELECT·!F2. F1·!F2 → SELECT Set; F2·!F1 → SELECT Reset.',
    tags: [
      { name: 'LEVEL', type: 'I', dataType: 'REAL', initial: 35, label: 'Səviyyə %' },
      { name: 'LOW_LIMIT', type: 'I', dataType: 'BOOL', initial: false, label: 'LOW Sensor (≤20%)' },
      { name: 'HIGH_LIMIT', type: 'I', dataType: 'BOOL', initial: false, label: 'HIGH Sensor (≥90%)' },
      { name: 'PUMP1_FAULT', type: 'I', dataType: 'BOOL', initial: false, label: 'Nasos 1 Nasaz' },
      { name: 'PUMP2_FAULT', type: 'I', dataType: 'BOOL', initial: false, label: 'Nasos 2 Nasaz' },
      { name: 'DRAIN_RATE', type: 'I', dataType: 'REAL', initial: 40, label: 'Çıxış sərfi %' },
      { name: 'PUMP1_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Nasos 1' },
      { name: 'PUMP2_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Nasos 2' },
      { name: 'ALARM', type: 'Q', dataType: 'BOOL', initial: false, label: 'Hər iki nasos nasaz' },
      { name: 'DEMAND', type: 'M', dataType: 'BOOL', initial: false, label: 'Doldurma tələbi' },
      { name: 'SELECT_BIT', type: 'M', dataType: 'BOOL', initial: false, label: 'Nasos 2 seçilib' },
      { name: 'P1_HOURS', type: 'M', dataType: 'REAL', initial: 0, label: 'N1 iş vaxtı (s)' },
      { name: 'P2_HOURS', type: 'M', dataType: 'REAL', initial: 0, label: 'N2 iş vaxtı (s)' },
    ],
    ladderRungs: [
      { id: 'r1', label: 'LOW → tələb', contacts: [{ tag: 'LOW_LIMIT', type: 'NO' }], coil: { tag: 'DEMAND', type: 'SET' } },
      { id: 'r2', label: 'HIGH → tələb bitdi', contacts: [{ tag: 'HIGH_LIMIT', type: 'NO' }], coil: { tag: 'DEMAND', type: 'RESET' } },
      { id: 'r3', label: 'Seçim: N2 az işləyib', contacts: [{ tag: 'LOW_LIMIT', type: 'NO' }, { tag: 'DEMAND', type: 'NC' }, { tag: 'P2_HOURS', type: 'NO', label: '< P1_HOURS' }], coil: { tag: 'SELECT_BIT', type: 'SET' } },
      { id: 'r4', label: 'Seçim: N1 az işləyib', contacts: [{ tag: 'LOW_LIMIT', type: 'NO' }, { tag: 'DEMAND', type: 'NC' }, { tag: 'P2_HOURS', type: 'NO', label: '>= P1_HOURS' }], coil: { tag: 'SELECT_BIT', type: 'RESET' } },
      { id: 'r5', label: 'Ehtiyat: N1 nasaz → N2', contacts: [{ tag: 'PUMP1_FAULT', type: 'NO' }, { tag: 'PUMP2_FAULT', type: 'NC' }], coil: { tag: 'SELECT_BIT', type: 'SET' } },
      { id: 'r6', label: 'Ehtiyat: N2 nasaz → N1', contacts: [{ tag: 'PUMP2_FAULT', type: 'NO' }, { tag: 'PUMP1_FAULT', type: 'NC' }], coil: { tag: 'SELECT_BIT', type: 'RESET' } },
      { id: 'r7', label: 'Nasos 1', contacts: [{ tag: 'DEMAND', type: 'NO' }, { tag: 'SELECT_BIT', type: 'NC' }, { tag: 'PUMP1_FAULT', type: 'NC' }], coil: { tag: 'PUMP1_RUN', type: 'COIL' } },
      { id: 'r8', label: 'Nasos 2', contacts: [{ tag: 'DEMAND', type: 'NO' }, { tag: 'SELECT_BIT', type: 'NO' }, { tag: 'PUMP2_FAULT', type: 'NC' }], coil: { tag: 'PUMP2_RUN', type: 'COIL' } },
      { id: 'r9', label: 'Hər iki nasos nasaz', contacts: [{ tag: 'PUMP1_FAULT', type: 'NO' }, { tag: 'PUMP2_FAULT', type: 'NO' }], coil: { tag: 'ALARM', type: 'COIL' } },
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Səviyyə', tag: 'LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'value', label: 'N1 iş vaxtı', tag: 'P1_HOURS', unit: 's' },
      { type: 'value', label: 'N2 iş vaxtı', tag: 'P2_HOURS', unit: 's' },
      { type: 'indicator', label: 'Nasos 1', tag: 'PUMP1_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'Nasos 2', tag: 'PUMP2_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'LOW', tag: 'LOW_LIMIT', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'HIGH', tag: 'HIGH_LIMIT', colorTrue: BLUE, colorFalse: OFF },
      { type: 'indicator', label: 'N1 Nasaz', tag: 'PUMP1_FAULT', colorTrue: RED, colorFalse: OFF },
      { type: 'indicator', label: 'N2 Nasaz', tag: 'PUMP2_FAULT', colorTrue: RED, colorFalse: OFF },
      { type: 'indicator', label: 'Alarm', tag: 'ALARM', colorTrue: RED, colorFalse: OFF },
    ],
    hmiButtons: [
      ...RUN_BUTTONS,
      { type: 'toggle', label: 'N1 XƏTA', tag: 'PUMP1_FAULT' },
      { type: 'toggle', label: 'N2 XƏTA', tag: 'PUMP2_FAULT' },
    ],
    hmiSliders: [{ type: 'slider', label: 'Çıxış sərfi', tag: 'DRAIN_RATE', min: 0, max: 100, step: 1, unit: '%' }],
    status: { timers: [], counters: [] },
    vizType: 'tank-dual-pump',
  },
  {
    id: 3,
    title: 'Temperatur nəzarəti, fan və alarm',
    slug: 'temperatur-fan-alarm',
    condition: 'Temperatur >30°C → fan işə düşsün. <25°C → fan dayansın. >50°C → alarm aktivləşsin. Sensor nasazlığı aşkar edilsin.',
    algorithm: [
      'Temperatur analoq sensorla oxunur (diapazon −10…110°C).',
      '>30°C olduqda fan Set olunur.',
      '<25°C olduqda fan Reset olunur (histerezis 25–30°C).',
      '>50°C olduqda alarm aktivləşir (istilik yükü fanın gücündən çox olduqda).',
      'Oxunuş diapazon sərhədinə (−10 və ya 110°C) düşərsə sensor nasazlığı verilir, fan təhlükəsizlik üçün işə düşür.'
    ],
    elements: ['Analoq temperatur sensoru', 'Fan motoru (Q)', 'Alarm (Q)', 'Müqayisə əmrləri', 'İstilik yükü (simulyasiya)'],
    plcLogic: 'TEMP > 30 → FAN Set; TEMP < 25 AND NOT FAULT → FAN Reset. TEMP > 50 AND NOT FAULT → ALARM. TEMP <= −10 OR TEMP >= 110 → SENSOR_FAULT → FAN Set (fail-safe).',
    tags: [
      { name: 'TEMP', type: 'I', dataType: 'REAL', initial: 22, label: 'Temperatur oxunuşu °C' },
      { name: 'HEAT', type: 'I', dataType: 'REAL', initial: 40, label: 'İstilik yükü %' },
      { name: 'SENSOR_BREAK', type: 'I', dataType: 'BOOL', initial: false, label: 'Sensor qırılması (test)' },
      { name: 'FAN_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Fan Motoru' },
      { name: 'ALARM_HIGH', type: 'Q', dataType: 'BOOL', initial: false, label: 'Yüksək Temp Alarmı' },
      { name: 'SENSOR_FAULT', type: 'M', dataType: 'BOOL', initial: false, label: 'Sensor Xətası' },
      { name: 'TEMP_REAL', type: 'M', dataType: 'REAL', initial: 22, label: 'Real temperatur', hidden: true },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Fan Set (>30°C)', contacts: [{ tag: 'TEMP', type: 'NO', label: '> 30' }], coil: { tag: 'FAN_RUN', type: 'SET' } },
      { id: 'r2', label: 'Fan Reset (<25°C)', contacts: [{ tag: 'TEMP', type: 'NO', label: '< 25' }, { tag: 'SENSOR_FAULT', type: 'NC' }], coil: { tag: 'FAN_RUN', type: 'RESET' } },
      { id: 'r3', label: 'Alarm (>50°C)', contacts: [{ tag: 'TEMP', type: 'NO', label: '> 50' }, { tag: 'SENSOR_FAULT', type: 'NC' }], coil: { tag: 'ALARM_HIGH', type: 'COIL' } },
      { id: 'r4', label: 'Sensor nasazlığı (≤ −10 və ya ≥ 110)', contacts: [{ tag: 'TEMP', type: 'NO', label: '<= -10' }], coil: { tag: 'SENSOR_FAULT', type: 'COIL' } },
      { id: 'r5', label: 'Fail-safe: fan işə', contacts: [{ tag: 'SENSOR_FAULT', type: 'NO' }], coil: { tag: 'FAN_RUN', type: 'SET' } },
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Temperatur', tag: 'TEMP', unit: '°C', min: -10, max: 110 },
      { type: 'indicator', label: 'Fan', tag: 'FAN_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'Alarm >50', tag: 'ALARM_HIGH', colorTrue: RED, colorFalse: OFF },
      { type: 'indicator', label: 'Sensor Xəta', tag: 'SENSOR_FAULT', colorTrue: RED, colorFalse: OFF },
    ],
    hmiButtons: [...RUN_BUTTONS, { type: 'toggle', label: 'SENSOR QIRILMA', tag: 'SENSOR_BREAK' }],
    hmiSliders: [{ type: 'slider', label: 'İstilik yükü', tag: 'HEAT', min: 0, max: 100, step: 1, unit: '%' }],
    status: { timers: [], counters: [] },
    vizType: 'temperature',
  },
  {
    id: 4,
    title: 'Tank doldurma, qarışdırma və boşaltma',
    slug: 'tank-doldurma-qarisdirma-bosaltma',
    condition: 'Tank boşdursa doldurma başlasın. Dolanda qarışdırıcı 10 saniyə işləsin. Temp >40°C → motor dayansın+alarm. Qarışdırma bitdikdən sonra boşaltma.',
    algorithm: [
      'LOW sensoru (tank boş) → doldurma klapanı açılır (faza 1).',
      'HIGH sensoru → doldurma bağlanır, qarışdırıcı işə düşür (faza 2).',
      'Qarışdırıcı 10 saniyə işləyir (TONR — saxlanan zamanlayıcı).',
      'Temp >40°C → qarışdırıcı dayanır, alarm; temp ≤38°C olanda qarışdırma qalan vaxtla davam edir.',
      'TONR dolduqda → boşaltma klapanı açılır (faza 3).',
      'LOW → boşaltma bağlanır, yeni dövr başlayır.'
    ],
    elements: ['LOW/HIGH sensorlar', 'Doldurma klapanı', 'Boşaltma klapanı', 'Qarışdırıcı motor', 'TONR (10s)', 'Temperatur sensoru'],
    plcLogic: 'Ardıcıl addım məntiqi (PHASE): 1 Doldurma → 2 Qarışdırma → 3 Boşaltma. MIXER = PHASE==2 AND NOT ALARM. TEMP > 40 → ALARM Set, TEMP <= 38 → ALARM Reset.',
    tags: [
      { name: 'LEVEL', type: 'I', dataType: 'REAL', initial: 0, label: 'Səviyyə %' },
      { name: 'LOW_SW', type: 'I', dataType: 'BOOL', initial: true, label: 'LOW sensor (≤5%)' },
      { name: 'HIGH_SW', type: 'I', dataType: 'BOOL', initial: false, label: 'HIGH sensor (≥95%)' },
      { name: 'TEMP', type: 'I', dataType: 'REAL', initial: 22, label: 'Temperatur °C' },
      { name: 'FILL_VALVE', type: 'Q', dataType: 'BOOL', initial: false, label: 'Doldurma Klapanı' },
      { name: 'MIXER_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Qarışdırıcı' },
      { name: 'DRAIN_VALVE', type: 'Q', dataType: 'BOOL', initial: false, label: 'Boşaltma Klapanı' },
      { name: 'ALARM', type: 'Q', dataType: 'BOOL', initial: false, label: 'Temp Alarmı (>40)' },
      { name: 'PHASE', type: 'M', dataType: 'INT', initial: 0, label: 'Faza' },
      { name: 'CYCLES', type: 'M', dataType: 'INT', initial: 0, label: 'Tamamlanmış dövr' },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Boş → doldurma fazası', contacts: [{ tag: 'PHASE', type: 'NO', label: '== 0' }, { tag: 'LOW_SW', type: 'NO' }], coil: { tag: 'PHASE', type: 'MOVE', label: '1' } },
      { id: 'r2', label: 'Doldurma klapanı', contacts: [{ tag: 'PHASE', type: 'NO', label: '== 1' }, { tag: 'HIGH_SW', type: 'NC' }], coil: { tag: 'FILL_VALVE', type: 'COIL' } },
      { id: 'r3', label: 'Dolu → qarışdırma fazası', contacts: [{ tag: 'PHASE', type: 'NO', label: '== 1' }, { tag: 'HIGH_SW', type: 'NO' }], coil: { tag: 'PHASE', type: 'MOVE', label: '2' } },
      { id: 'r4', label: 'Qarışdırıcı', contacts: [{ tag: 'PHASE', type: 'NO', label: '== 2' }, { tag: 'ALARM', type: 'NC' }], coil: { tag: 'MIXER_RUN', type: 'COIL' } },
      { id: 'r5', label: 'Qarışdırma vaxtı', contacts: [{ tag: 'MIXER_RUN', type: 'NO' }], coil: { tag: 'MIX_TIMER', type: 'TONR', label: 'PT=10s' } },
      { id: 'r6', label: '10s bitdi → boşaltma fazası', contacts: [{ tag: 'MIX_TIMER.Q', type: 'NO' }], coil: { tag: 'PHASE', type: 'MOVE', label: '3' } },
      { id: 'r7', label: 'Boşaltma klapanı', contacts: [{ tag: 'PHASE', type: 'NO', label: '== 3' }], coil: { tag: 'DRAIN_VALVE', type: 'COIL' } },
      { id: 'r8', label: 'Temp alarmı Set', contacts: [{ tag: 'TEMP', type: 'NO', label: '> 40' }], coil: { tag: 'ALARM', type: 'SET' } },
      { id: 'r9', label: 'Temp alarmı Reset', contacts: [{ tag: 'TEMP', type: 'NO', label: '<= 38' }], coil: { tag: 'ALARM', type: 'RESET' } },
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Səviyyə', tag: 'LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'bar', label: 'Temperatur', tag: 'TEMP', unit: '°C', min: 0, max: 80 },
      { type: 'indicator', label: 'Doldurma', tag: 'FILL_VALVE', colorTrue: BLUE, colorFalse: OFF },
      { type: 'indicator', label: 'Qarışdırıcı', tag: 'MIXER_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'Boşaltma', tag: 'DRAIN_VALVE', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Alarm', tag: 'ALARM', colorTrue: RED, colorFalse: OFF },
    ],
    hmiButtons: RUN_BUTTONS,
    hmiSliders: [{ type: 'slider', label: 'Temperatur (test)', tag: 'TEMP', min: 10, max: 80, step: 1, unit: '°C' }],
    status: {
      timers: [{ name: 'MIX_TIMER', label: 'TONR qarışdırma 10s' }],
      counters: [],
      phase: { tag: 'PHASE', labels: ['Gözləmə', 'Doldurma', 'Qarışdırma', 'Boşaltma'] },
    },
    vizType: 'tank-fill-mix-drain',
  },
  {
    id: 5,
    title: 'Butulka doldurma və pauza rejimi',
    slug: 'butulka-doldurma-pauza',
    condition: 'Sensor butulkanı aşkar edir → konveyer dayanır. Doldurma 3 saniyə açılır. Konveyer davam edir. 15 butulkadan sonra pauza.',
    algorithm: [
      'Start → konveyer işə düşür.',
      'Sensor butulkanı gördükdə (yüksələn cəbhə) konveyer dayanır, klapan açılır.',
      'TON(3s) dolduqda klapan bağlanır, butulka sayılır, konveyer davam edir.',
      'CTU 15-ə çatdıqda sistem pauzaya keçir.',
      '"DAVAM" düyməsi sayğacı sıfırlayır və pauzanı götürür.'
    ],
    elements: ['Butulka sensoru', 'Konveyer motoru', 'Doldurma klapanı', 'TON(3s)', 'CTU(15)', 'DAVAM düyməsi'],
    plcLogic: 'Klapan və konveyer qarşılıqlı bloklanır: CONVEYOR = NOT FILL_VALVE AND NOT PAUSE. Butulka yoxdursa doldurma yoxdur.',
    tags: [
      { name: 'SENSOR', type: 'I', dataType: 'BOOL', initial: false, label: 'Butulka Sensoru' },
      { name: 'CMD_RESUME', type: 'I', dataType: 'BOOL', initial: false, label: 'DAVAM əmri' },
      { name: 'CONVEYOR_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Konveyer' },
      { name: 'FILL_VALVE', type: 'Q', dataType: 'BOOL', initial: false, label: 'Doldurma Klapanı' },
      { name: 'COUNT', type: 'M', dataType: 'INT', initial: 0, label: 'Butulka Sayı' },
      { name: 'PAUSE', type: 'M', dataType: 'BOOL', initial: false, label: 'Pauza' },
      { name: 'BOTTLE_POS', type: 'M', dataType: 'REAL', initial: 18, label: 'Lent mövqeyi', hidden: true },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Butulka gəldi → doldurma', contacts: [{ tag: 'SENSOR', type: 'NO', label: '↑' }, { tag: 'PAUSE', type: 'NC' }], coil: { tag: 'FILL_VALVE', type: 'SET' } },
      { id: 'r2', label: 'Doldurma vaxtı', contacts: [{ tag: 'FILL_VALVE', type: 'NO' }], coil: { tag: 'FILL_TIMER', type: 'TON', label: 'PT=3s' } },
      { id: 'r3', label: '3s bitdi → klapan bağlanır', contacts: [{ tag: 'FILL_TIMER.Q', type: 'NO' }], coil: { tag: 'FILL_VALVE', type: 'RESET' } },
      { id: 'r4', label: 'Butulka sayıcısı', contacts: [{ tag: 'FILL_TIMER.Q', type: 'NO' }], coil: { tag: 'BOTTLE_CTU', type: 'CTU', label: 'PV=15' } },
      { id: 'r5', label: '15 butulka → pauza', contacts: [{ tag: 'COUNT', type: 'NO', label: '>= 15' }], coil: { tag: 'PAUSE', type: 'SET' } },
      { id: 'r6', label: 'DAVAM → pauza bitir', contacts: [{ tag: 'CMD_RESUME', type: 'NO' }], coil: { tag: 'PAUSE', type: 'RESET' } },
      { id: 'r7', label: 'Konveyer', contacts: [{ tag: 'FILL_VALVE', type: 'NC' }, { tag: 'PAUSE', type: 'NC' }], coil: { tag: 'CONVEYOR_RUN', type: 'COIL' } },
    ],
    hmiDisplays: [
      { type: 'value', label: 'Butulka sayı', tag: 'COUNT', unit: '/ 15' },
      { type: 'indicator', label: 'Konveyer', tag: 'CONVEYOR_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'Sensor', tag: 'SENSOR', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Klapan', tag: 'FILL_VALVE', colorTrue: BLUE, colorFalse: OFF },
      { type: 'indicator', label: 'Pauza', tag: 'PAUSE', colorTrue: AMBER, colorFalse: OFF },
    ],
    hmiButtons: [...RUN_BUTTONS, { type: 'pulse', label: 'DAVAM', tag: 'CMD_RESUME' }],
    hmiSliders: [],
    status: {
      timers: [{ name: 'FILL_TIMER', label: 'TON doldurma 3s' }],
      counters: [{ name: 'BOTTLE_CTU', label: 'CTU butulka' }],
    },
    vizType: 'bottle-conveyor',
  },
  {
    id: 6,
    title: 'Təzyiq nəzarəti və kompressor idarəetməsi',
    slug: 'tezyiq-kompressor-nezareti',
    condition: 'Təzyiq <5 bar → kompressor Set. >8 bar → Reset. Max 20s işləyə bilər, 5s istirahət. Təzyiq artmırsa → fault.',
    algorithm: [
      'Təzyiq <5 bar olduqda tələb Set olunur, kompressor işləyir.',
      'Təzyiq >8 bar olduqda tələb Reset, kompressor dayanır.',
      'Kompressor fasiləsiz 20s işlədikdə (TON 20s) məcburi 5s istirahətə keçir (TON 5s), sonra yenidən işləyə bilər.',
      'İş zamanı hər 5s-də təzyiq 0.2 bar-dan az artarsa sızma xətası (FAULT) saxlanılır, kompressor dayanır.',
      '"XƏTA SIFIRLA" düyməsi FAULT-u sıfırlayır.'
    ],
    elements: ['Analoq təzyiq sensoru', 'Kompressor (Q)', 'TON(20s iş, 5s istirahət, 5s nəzarət)', 'Fault lampası', 'Sızma simulyasiyası'],
    plcLogic: '<5 → DEMAND Set; >8 → DEMAND Reset. COMP = DEMAND AND NOT REST AND NOT FAULT. RUN_TIMER(20s).Q → REST Set; REST_TIMER(5s).Q → REST Reset. CHECK_TIMER(5s).Q AND ΔP < 0.2 → FAULT Set.',
    tags: [
      { name: 'PRESSURE', type: 'I', dataType: 'REAL', initial: 4, label: 'Təzyiq (bar)' },
      { name: 'USAGE', type: 'I', dataType: 'REAL', initial: 40, label: 'Hava sərfi %' },
      { name: 'LEAK', type: 'I', dataType: 'BOOL', initial: false, label: 'Sızma (test)' },
      { name: 'CMD_RESET', type: 'I', dataType: 'BOOL', initial: false, label: 'Xəta sıfırla əmri' },
      { name: 'COMP_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Kompressor' },
      { name: 'FAULT', type: 'Q', dataType: 'BOOL', initial: false, label: 'Xəta (sızma)' },
      { name: 'DEMAND', type: 'M', dataType: 'BOOL', initial: false, label: 'Təzyiq tələbi' },
      { name: 'REST', type: 'M', dataType: 'BOOL', initial: false, label: 'İstirahət rejimi' },
      { name: 'RUN_TIME', type: 'M', dataType: 'REAL', initial: 0, label: 'Fasiləsiz iş (s)' },
      { name: 'P_REF', type: 'M', dataType: 'REAL', initial: 4, label: 'Nəzarət təzyiqi', hidden: true },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Tələb Set (<5 bar)', contacts: [{ tag: 'PRESSURE', type: 'NO', label: '< 5' }], coil: { tag: 'DEMAND', type: 'SET' } },
      { id: 'r2', label: 'Tələb Reset (>8 bar)', contacts: [{ tag: 'PRESSURE', type: 'NO', label: '> 8' }], coil: { tag: 'DEMAND', type: 'RESET' } },
      { id: 'r3', label: 'Kompressor', contacts: [{ tag: 'DEMAND', type: 'NO' }, { tag: 'REST', type: 'NC' }, { tag: 'FAULT', type: 'NC' }], coil: { tag: 'COMP_RUN', type: 'COIL' } },
      { id: 'r4', label: 'Maksimum iş vaxtı', contacts: [{ tag: 'COMP_RUN', type: 'NO' }], coil: { tag: 'RUN_TIMER', type: 'TON', label: 'PT=20s' } },
      { id: 'r5', label: '20s → istirahət', contacts: [{ tag: 'RUN_TIMER.Q', type: 'NO' }], coil: { tag: 'REST', type: 'SET' } },
      { id: 'r6', label: 'İstirahət vaxtı', contacts: [{ tag: 'REST', type: 'NO' }], coil: { tag: 'REST_TIMER', type: 'TON', label: 'PT=5s' } },
      { id: 'r7', label: '5s → istirahət bitdi', contacts: [{ tag: 'REST_TIMER.Q', type: 'NO' }], coil: { tag: 'REST', type: 'RESET' } },
      { id: 'r8', label: 'Təzyiq artımı nəzarəti', contacts: [{ tag: 'COMP_RUN', type: 'NO' }], coil: { tag: 'CHECK_TIMER', type: 'TON', label: 'PT=5s' } },
      { id: 'r9', label: 'ΔP < 0.2 bar → sızma xətası', contacts: [{ tag: 'CHECK_TIMER.Q', type: 'NO', label: 'ΔP<0.2' }], coil: { tag: 'FAULT', type: 'SET' } },
      { id: 'r10', label: 'Xəta sıfırlama', contacts: [{ tag: 'CMD_RESET', type: 'NO' }], coil: { tag: 'FAULT', type: 'RESET' } },
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Təzyiq', tag: 'PRESSURE', unit: 'bar', min: 0, max: 12 },
      { type: 'bar', label: 'Fasiləsiz iş', tag: 'RUN_TIME', unit: 's', min: 0, max: 20 },
      { type: 'indicator', label: 'Kompressor', tag: 'COMP_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'İstirahət', tag: 'REST', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Sızma', tag: 'LEAK', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Xəta', tag: 'FAULT', colorTrue: RED, colorFalse: OFF },
    ],
    hmiButtons: [
      ...RUN_BUTTONS,
      { type: 'toggle', label: 'SIZMA', tag: 'LEAK' },
      { type: 'pulse', label: 'XƏTA SIFIRLA', tag: 'CMD_RESET' },
    ],
    hmiSliders: [{ type: 'slider', label: 'Hava sərfi', tag: 'USAGE', min: 0, max: 100, step: 1, unit: '%' }],
    status: {
      timers: [
        { name: 'RUN_TIMER', label: 'TON iş 20s' },
        { name: 'REST_TIMER', label: 'TON istirahət 5s' },
        { name: 'CHECK_TIMER', label: 'TON təzyiq nəzarəti 5s' },
      ],
      counters: [],
    },
    vizType: 'pressure-compressor',
  },
  {
    id: 7,
    title: 'Tank A-dan Tank B-yə ötürmə',
    slug: 'tank-a-tank-b-oturme',
    condition: 'Tank A doludur → nasos Tank B-yə ötürür. Tank B dolduqda → nasos dayanır. Sensor ziddiyyəti → alarm.',
    algorithm: [
      'Tank A dolu (A_HIGH) VƏ Tank B boş (B_LOW) → nasos Set.',
      'Tank B dolu (B_HIGH) YAXUD Tank A boş (A_LOW) → nasos Reset.',
      'Eyni tankda HIGH və LOW sensorları eyni anda aktivdirsə — sensor ziddiyyəti → ALARM, nasos dayanır.',
      '"SENSOR XƏTASI" düyməsi B_HIGH sensorunu ilişdirir (test).'
    ],
    elements: ['Tank A/B HIGH və LOW sensorları', 'Ötürmə nasosu', 'Məntiq "VƏ" / "YAXUD" əmrləri', 'Alarm lampası'],
    plcLogic: 'A_HIGH·B_LOW·!ALARM → PUMP Set. B_HIGH + A_LOW + ALARM → PUMP Reset. (A_HIGH·A_LOW) + (B_HIGH·B_LOW) → ALARM.',
    tags: [
      { name: 'TANK_A_LEVEL', type: 'I', dataType: 'REAL', initial: 100, label: 'Tank A Səviyyə %' },
      { name: 'TANK_B_LEVEL', type: 'I', dataType: 'REAL', initial: 0, label: 'Tank B Səviyyə %' },
      { name: 'A_HIGH', type: 'I', dataType: 'BOOL', initial: true, label: 'A dolu (≥95%)' },
      { name: 'A_LOW', type: 'I', dataType: 'BOOL', initial: false, label: 'A boş (≤5%)' },
      { name: 'B_HIGH', type: 'I', dataType: 'BOOL', initial: false, label: 'B dolu (≥95%)' },
      { name: 'B_LOW', type: 'I', dataType: 'BOOL', initial: true, label: 'B boş (≤5%)' },
      { name: 'SENSOR_FAIL', type: 'I', dataType: 'BOOL', initial: false, label: 'B_HIGH ilişib (test)' },
      { name: 'TANK_A_IN', type: 'I', dataType: 'REAL', initial: 3, label: 'A dolma sərfi %/s' },
      { name: 'TANK_B_OUT', type: 'I', dataType: 'REAL', initial: 3, label: 'B boşalma sərfi %/s' },
      { name: 'PUMP_RUN', type: 'Q', dataType: 'BOOL', initial: false, label: 'Ötürmə Nasosu' },
      { name: 'ALARM', type: 'Q', dataType: 'BOOL', initial: false, label: 'Sensor Ziddiyyəti' },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Nasosu işə sal', contacts: [{ tag: 'A_HIGH', type: 'NO' }, { tag: 'B_LOW', type: 'NO' }, { tag: 'ALARM', type: 'NC' }], coil: { tag: 'PUMP_RUN', type: 'SET' } },
      { id: 'r2', label: 'B dolu → dayan', contacts: [{ tag: 'B_HIGH', type: 'NO' }], coil: { tag: 'PUMP_RUN', type: 'RESET' } },
      { id: 'r3', label: 'A boş → dayan (quru işləmə)', contacts: [{ tag: 'A_LOW', type: 'NO' }], coil: { tag: 'PUMP_RUN', type: 'RESET' } },
      { id: 'r4', label: 'Ziddiyyət: Tank B', contacts: [{ tag: 'B_HIGH', type: 'NO' }, { tag: 'B_LOW', type: 'NO' }], coil: { tag: 'ALARM', type: 'COIL' } },
      { id: 'r5', label: 'Ziddiyyət: Tank A', contacts: [{ tag: 'A_HIGH', type: 'NO' }, { tag: 'A_LOW', type: 'NO' }], coil: { tag: 'ALARM', type: 'COIL' } },
      { id: 'r6', label: 'Alarm → nasos dayanır', contacts: [{ tag: 'ALARM', type: 'NO' }], coil: { tag: 'PUMP_RUN', type: 'RESET' } },
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Tank A', tag: 'TANK_A_LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'bar', label: 'Tank B', tag: 'TANK_B_LEVEL', unit: '%', min: 0, max: 100 },
      { type: 'indicator', label: 'Nasos', tag: 'PUMP_RUN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'A dolu', tag: 'A_HIGH', colorTrue: BLUE, colorFalse: OFF },
      { type: 'indicator', label: 'B dolu', tag: 'B_HIGH', colorTrue: BLUE, colorFalse: OFF },
      { type: 'indicator', label: 'B boş', tag: 'B_LOW', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Alarm', tag: 'ALARM', colorTrue: RED, colorFalse: OFF },
    ],
    hmiButtons: [...RUN_BUTTONS, { type: 'toggle', label: 'SENSOR XƏTASI', tag: 'SENSOR_FAIL' }],
    hmiSliders: [
      { type: 'slider', label: 'Tank A dolumu', tag: 'TANK_A_IN', min: 0, max: 10, step: 1, unit: '%/s' },
      { type: 'slider', label: 'Tank B boşalması', tag: 'TANK_B_OUT', min: 0, max: 10, step: 1, unit: '%/s' },
    ],
    status: { timers: [], counters: [] },
    vizType: 'dual-tank-transfer',
  },
  {
    id: 8,
    title: 'Avtomatik qapı idarəetməsi',
    slug: 'avtomatik-qapi-idareetmesi',
    condition: 'Sensor obyekt aşkar edir → qapı açılır. 5s sonra bağlanır. Bağlanarkən sensor yenidən görsə → açılsın. Limit switch-lər.',
    algorithm: [
      'Sensor=1 → açma motoru Set (OPEN limitinə qədər).',
      'OPEN limit çatdı → açma Reset; obyekt yoxdursa TON(5s) başlayır.',
      '5s dolduqda → bağlama motoru Set.',
      'Bağlanarkən Sensor=1 → bağlama Reset, açma Set (qapı yenidən açılır).',
      'CLOSE limit çatdı → bağlama Reset.',
      'Açma və bağlama motorları qarşılıqlı bloklanır.'
    ],
    elements: ['Obyekt sensoru', 'OPEN/CLOSE limit switch-lər', 'Açma və bağlama motorları', 'TON(5s)'],
    plcLogic: 'Motor istiqamətləri qarşılıqlı bloklama ilə qorunur. Sensor həmişə açma əmrinə üstünlük verir. "SENSOR TEST" düyməsini basılı saxlayın — obyekt qapıdadır.',
    tags: [
      { name: 'DOOR_POS', type: 'I', dataType: 'REAL', initial: 0, label: 'Qapı Mövqeyi %' },
      { name: 'OBJECT_SENSOR', type: 'I', dataType: 'BOOL', initial: false, label: 'Obyekt Sensoru' },
      { name: 'LS_OPEN', type: 'I', dataType: 'BOOL', initial: false, label: 'OPEN limit switch' },
      { name: 'LS_CLOSED', type: 'I', dataType: 'BOOL', initial: true, label: 'CLOSE limit switch' },
      { name: 'OPEN_MOTOR', type: 'Q', dataType: 'BOOL', initial: false, label: 'Açma Motoru' },
      { name: 'CLOSE_MOTOR', type: 'Q', dataType: 'BOOL', initial: false, label: 'Bağlama Motoru' },
    ],
    ladderRungs: [
      { id: 'r1', label: 'Obyekt → açma', contacts: [{ tag: 'OBJECT_SENSOR', type: 'NO' }, { tag: 'LS_OPEN', type: 'NC' }], coil: { tag: 'OPEN_MOTOR', type: 'SET' } },
      { id: 'r2', label: 'OPEN limit → açma dayanır', contacts: [{ tag: 'LS_OPEN', type: 'NO' }], coil: { tag: 'OPEN_MOTOR', type: 'RESET' } },
      { id: 'r3', label: 'Açıq qalma vaxtı', contacts: [{ tag: 'LS_OPEN', type: 'NO' }, { tag: 'OBJECT_SENSOR', type: 'NC' }], coil: { tag: 'DOOR_TIMER', type: 'TON', label: 'PT=5s' } },
      { id: 'r4', label: '5s → bağlama', contacts: [{ tag: 'DOOR_TIMER.Q', type: 'NO' }, { tag: 'OPEN_MOTOR', type: 'NC' }], coil: { tag: 'CLOSE_MOTOR', type: 'SET' } },
      { id: 'r5', label: 'Bağlanarkən obyekt → bağlama dayanır', contacts: [{ tag: 'OBJECT_SENSOR', type: 'NO' }], coil: { tag: 'CLOSE_MOTOR', type: 'RESET' } },
      { id: 'r6', label: 'CLOSE limit → bağlama dayanır', contacts: [{ tag: 'LS_CLOSED', type: 'NO' }], coil: { tag: 'CLOSE_MOTOR', type: 'RESET' } },
    ],
    hmiDisplays: [
      { type: 'bar', label: 'Qapı mövqeyi', tag: 'DOOR_POS', unit: '%', min: 0, max: 100 },
      { type: 'indicator', label: 'Sensor', tag: 'OBJECT_SENSOR', colorTrue: AMBER, colorFalse: OFF },
      { type: 'indicator', label: 'Açılır', tag: 'OPEN_MOTOR', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'Bağlanır', tag: 'CLOSE_MOTOR', colorTrue: BLUE, colorFalse: OFF },
      { type: 'indicator', label: 'OPEN limit', tag: 'LS_OPEN', colorTrue: GREEN, colorFalse: OFF },
      { type: 'indicator', label: 'CLOSE limit', tag: 'LS_CLOSED', colorTrue: BLUE, colorFalse: OFF },
    ],
    hmiButtons: [
      { type: 'start', label: 'SİSTEM ON' },
      { type: 'stop', label: 'SİSTEM OFF' },
      { type: 'momentary', label: 'SENSOR TEST', tag: 'OBJECT_SENSOR' },
    ],
    hmiSliders: [],
    status: { timers: [{ name: 'DOOR_TIMER', label: 'TON açıq qalma 5s' }], counters: [] },
    vizType: 'auto-door',
  },
];
