import os
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, Inches

# Ensure docs folder exists
os.makedirs('docs', exist_ok=True)

# Create document
doc = Document()

# Title page
title = doc.add_heading('SCADA Operator Guide', level=0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

# Add subtitle in Azerbaijani
subtitle = doc.add_paragraph('Sənaye SCADA Sistem Operatoru Təlimatları')
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
subtitle.runs[0].font.size = Pt(14)

# Add a page break
doc.add_page_break()

# Table of Contents placeholder (Word will generate automatically when opened)
para = doc.add_paragraph('Mündəricat')
para.style = 'Heading 1'
para.alignment = WD_ALIGN_PARAGRAPH.CENTER
# Note: To generate a Table of Contents, open the document in Word and insert a TOC (References -> Table of Contents).

# Helper function to add sections

def add_section(title_text, content_lines):
    doc.add_heading(title_text, level=1)
    for line in content_lines:
        p = doc.add_paragraph(line)
        p.style = 'Normal'
        p.runs[0].font.size = Pt(11)

# Section contents (Azerbaijani). Below is a concise version; you can expand as needed.
sections = [
    ('Giriş', [
        'Bu sənəd SCADA sisteminin operatorları üçün tam təlimat verir.',
        'Sistem su rezervuarının idarə olunması, alarmların monitorinqi və dashboard istifadəsini əhatə edir.'
    ]),
    ('Sistemin Məqsədi', [
        'Sistemin əsas məqsədi su səviyyəsini PID idarəetmə ilə tənzimləmək, prosesləri vizuallaşdırmaq və alarmları idarə etməkdir.'
    ]),
    ('Dashboard ilə Tanışlıq', [
        'Header – Sistem statusu, vaxt və bağlantı göstəriciləri.',
        'Footer – Sistemin işləmə vaxtı, alarmların sayı və istifadəçi rolu.',
        'PID Tənzimləyici – Setpoint, Kp, Ki, Kd və pompa gücünün tənzimlənməsi.',
        'Proses İdarəsi – START / STOP düymələri, Drain Rate sürüşgüsü, AUTO / MANUAL rejimi.'
    ]),
    ('Sistəmə Başlanğıc', [
        'Sistemi başladın və ya dayandırın: Dashboard‑da "BAŞLAT" (Play) və "DAYANDIR" (Square) düymələrinə klikləyin.',
        'İlkin setpoint dəyərini 50% olaraq təyin edin.'
    ]),
    ('Header Status Paneli', [
        'PLC State – RUN (yaşıl) və ya STOP (narıncı) göstərir.',
        'Gateway – ONLINE (yaşıl) və ya OFFLINE (boz) vəziyyətini göstərir.',
        'Saat – Azərbaycan saat dilimində göstərilir.'
    ]),
    ('PID Tənzimləyici Paneli', [
        'Setpoint – Səviyyə hədəfi (%).',
        'Kp, Ki, Kd – PID parametrləri.',
        'Auto‑Tune düyməsi – Parametrləri standart 2.0, 0.1, 0.5 dəyərinə qaytarır.',
        'Rənglər: Input sahələri qara fon, açıq mavi sərhədlə.',
        'Operator setpoint‑i dəyişdirdikdə "Enter" ya da fokus itirdikdə təsir göstərir.'
    ]),
    ('Proses İdarəetmə Paneli', [
        'START – Prosesin simulasiya modunu işə salır (qırmızı düymə).',
        'STOP – Simulyasiyanı dayandırır.',
        'RESET – Bütün parametrləri ilkin vəziyyətə qaytarır.',
        'Drain Rate – Su çıxış sürətini % ilə tənzimləyir, sürüşgü hərəkəti zamanı real vaxtda göstərici yenilənir.',
        'Rənglər: Aktiv (RUN) yaşıla, deaktiv (STOP) narıncaya.'
    ]),
    ('3D Rəqəmsal Əkiz', [
        'DigitalTwin komponenti real‑zamanlı su həcmi və səviyyə vizualizasiyasını göstərir.',
        'Pumpanın döndürülməsi rəngli animasiya ilə göstərilir.',
        'Suyun drain olunması tankın alt hissəsində animasiya ilə göstərilir.'
    ]),
    ('Siemens HMI Paneli', [
        'START, STOP, AUTO, MANUAL düymələri ilə pompanın işləməsini idarə edin.',
        'Pump Indicator – Pompa aktiv olduqda yaşıl, dayandıqda boz.'
    ]),
    ('Tag Monitor', [
        'PLC‑dəki tag‑ların (LOW_LIMIT, HIGH_LIMIT, MAN_RUN, PUMP_ENABLE və s.) həqiqi dəyərlərini göstərin.',
        'Rənglər: TRUE – Yaşıl, FALSE – Qırmızı.',
        'Operator burada alarmların səbəbini izləyə bilər.'
    ]),
    ('Ladder Logic Monitor', [
        'LadderEditor komponenti PLC‑nin ladder diagramını göstərir.',
        'Rəngli xəttlər və məntiq blokları operatora məntiqi axını anlamağa kömək edir.'
    ]),
    ('Analitika Paneli', [
        'System‑runtime, unacknowledged alarms və OPC UA bağlantısını göstərir.',
        'Rəngli ikonlar: Zəngin vizual göstəricilər.'
    ]),
    ('Alarmların İdarə Edilməsi', [
        'AlarmPanel aktiv alarmları aşağıdakı formatda göstərir:',
        '* HIGH – "Yüksək Səviyyə Alarmı (L > 95%)" – qırmızı.',
        '* LOW – "Aşağı Səviyyə Alarmı (L < 5%)" – sarı.',
        'Hamısını Təsdiqlə düyməsi ilə alarmları qəbul edin.'
    ]),
    ('Event Console', [
        'INFO – Məlumat mesajları (ağ rəng).',
        'WARNING – Xəbərdarlıqlar (narıncı).',
        'ALARM – Kritik alarmlar (qırmızı).' 
    ]),
    ('Demo Təqdimat Ssenarisi', [
        '1. Sistem başladın – "BAŞLAT" düyməsi.',
        '2. Setpoint‑i 70% olaraq təyin edin.',
        '3. PID‑in pompa gücünü izləyin, səviyyə yüksəlir.',
        '4. Drain Rate‑i 50% artırın, səviyyə düşür.',
        '5. Alarmların yaranması (L > 95% və ya L < 5%).',
        '6. AlarmPanel‑də alarmları görüb təsdiqləyin.',
        '7. AUTO‑dan MANUAL‑a keçin və pompa gücünü əl ilə tənzimləyin.',
        '8. Sistem dayandıqda "DAYANDIR" düyməsi ilə dayandırın.',
        '9. "RESET" ilə bütün parametrləri ilkin hala qaytarın.'
    ]),
    ('Təhlükəsizlik Qaydaları', [
        '• Həmişə alarmları izləyin və vaxtında cavab verin.',
        '• AUTO rejimində pompa limitlərini aşmayın.',
        '• MANUAL rejimində pompa yalnız PUMP_ENABLE TRUE olduqda işləsin.',
        '• Sistemi mütəmadi olaraq backup edin.'
    ]),
    ('Nəticə', [
        'Bu təlimat operatora SCADA‑nın bütün funksiyalarını təhlükəsiz və effektiv idarə etməyə imkan verir.'
    ])
]

for title, lines in sections:
    add_section(title, lines)

# Save document
output_path = os.path.join('docs', 'SCADA_Operator_Guide_AZ.docx')
doc.save(output_path)
print(f'Document generated at {output_path}')
