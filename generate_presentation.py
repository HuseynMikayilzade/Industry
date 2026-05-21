import os
import sys
import docx
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH

def main():
    doc = docx.Document()
    
    # Title
    title = doc.add_heading("SCADA Təqdimat və Operator Təlimatı", 0)
    title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    subtitle = doc.add_paragraph("S7-1200 PID Su Səviyyəsi İdarəetmə Sistemi")
    subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
    subtitle.runs[0].font.size = Pt(16)
    
    doc.add_paragraph("\nBu sənəd sistemin həm vizual təqdimatı, həm də operatorlar üçün tam istifadə təlimatı funksiyasını daşıyır.\n")
    doc.add_page_break()

    # Define sections
    sections = [
        ("1. Layihənin Ümumi Təsviri", "Bu layihə, S7-1200 PLC əsasında su səviyyəsinin avtomatik idarə olunmasını və SCADA üzərindən vizuallaşdırılmasını təmin edən tam funksional sənaye simulyasiyasıdır.", None),
        ("2. Sistemin Məqsədi", "Məqsəd həm avtomatik PID idarəetməsini nümayiş etdirmək, həm də operatora real vaxt rejimində proseslərə müdaxilə etmək (Manual rejim) və qəza (Alarm) vəziyyətlərində düzgün qərar vermək üçün idarəetmə interfeysi təqdim etməkdir.", None),
        ("3. Dashboard Arxitekturası", "Sistem müasir React və 3D vizuallaşdırma texnologiyalarından istifadə edərək real vaxt rejimində PLC ilə əlaqə qurur.", None),
        ("4. Dashboard Ümumi Görünüşü", "Aşağıdakı ekran şəkli sistemin ümumi vəziyyətini, idarəetmə panellərini və 3D vizuallaşdırmanı göstərir.", "01_Full_Dashboard.png"),
        ("5. Header Panel İzahı", "Header panel sistemin ümumi statusunu, tarix/saat məlumatını və əsas naviqasiya elementlərini ehtiva edir.", "02_Header_Panel.png"),
        ("6. PID İdarəetmə Sistemi", "PID (Proportional, Integral, Derivative) bloku prosesin əsas mərkəzidir.\nSetpoint: Hədəf su səviyyəsi.\nKP, KI, KD: PID parametrləridir. Sistem avtomatik olaraq PUMP gücünü bu dəyərlərə əsasən hesablayır.", "03_PID_Controller.png"),
        ("7. Proses İdarəetməsi", "Manual və Auto rejimlər arası keçid, Start/Stop əmrləri bu paneldən verilir.", "04_Process_Control.png"),
        ("8. 3D Digital Twin", "Digital Twin, real su çəninin 3D modelidir. Su səviyyəsi və nasosların işi vizual olaraq burada canlandırılır.", "05_3D_Digital_Twin.png"),
        ("9. Siemens HMI Operator Paneli", "Real sənaye panellərinin (HMI) ekvivalentidir. Qırmızı və yaşıl indikatorlar nasos və klapanların vəziyyətini bildirir.", "06_Siemens_HMI_Panel.png"),
        ("10. Trend Monitorinq Sistemi", "Trend qrafikləri real vaxt rejimində Setpoint (Hədəf) və Process Variable (Real səviyyə) dəyərlərinin dəyişimini çəkir.", "07_Trend_Charts.png"),
        ("11. PLC Tag Monitor", "Sistemdəki bütün giriş-çıxış (I/O) siqnallarının və daxili dəyişənlərin (Tags) canlı vəziyyətini göstərir.", "08_Tag_Monitor.png"),
        ("12. Ladder Logic Monitorinqi", "PLC proqramının Ladder formatında real vaxt rejimində necə işlədiyini, cərəyanın (məntiqin) hansı xətlərdən keçdiyini vizuallaşdırır.", "09_Ladder_Logic.png"),
        ("13. Alarm və Təhlükəsizlik Sistemi", "Sistemdə baş verən xətalar (Məsələn: Çox yüksək su səviyyəsi) qırmızı rənglə ekranda görünür və operatorun təsdiqini (ACK) tələb edir.", "10_Alarm_Panel.png"),
        ("14. Historian və Arxiv Sistemi", "Keçmiş data bazasını, siqnalların tarixçəsini saxlayır.", "11_Historian.png"),
        ("15. Event Console", "Sistemdə baş verən hər bir kiçik hadisə, o cümlədən istifadəçi klikləri və rejim dəyişiklikləri bu konsolda qeydiyyata alınır.", "12_Event_Console.png"),
        ("16. Footer / Status Bar", "Sistemin PLC ilə əlaqə statusunu, ping vaxtını və ümumi sağlamlığını (Health) göstərir.", "13_Footer_Status_Bar.png"),
        ("17. Responsive Dashboard Sistemi", "Sistem həm planşet, həm də mobil cihazlarda problemsiz işləyəcək şəkildə dizayn edilmişdir.", "14_Responsive_Tablet.png"),
        ("18. Operator Workflow-u", "1. Sistemi yoxla\n2. Setpoint təyin et\n3. Auto rejimə keç\n4. Monitorinq et\n5. Alarmlara reaksiya ver", None),
        ("19. Demo Təqdimat Axını", "Təqdimat zamanı:\n- Əvvəlcə ümumi görünüşü göstərin.\n- Sonra PID panelində Setpoint-i 60-a qaldırın və 3D animasıyanı izləyin.\n- Sonda Alarm yaradaraq sistemin reaksiyasını test edin.", None),
        ("20. Alarm Hallarında Operator Davranışı", "Qırmızı Alarm yananda ilk olaraq səbəb araşdırılır (Event Console vasitəsilə), sonra 'ACK' (Təsdiq) düyməsinə basılır.", None),
        ("21. Təhlükəsizlik Tövsiyələri", "Hər zaman sistemin 'Auto' rejimində olduğuna diqqət edin. Əgər sensorlar xəta verərsə dərhal 'Manual' rejimə keçərək nasosları dayandırın.", None),
        ("22. Nəticə", "Bu SCADA interfeysi istənilən sənaye mühitində tətbiq oluna biləcək qədər etibarlı və interaktivdir.", None)
    ]

    docs_dir = os.path.join(os.path.dirname(__file__), "docs")
    
    for title_text, body_text, img_file in sections:
        doc.add_heading(title_text, level=1)
        doc.add_paragraph(body_text)
        
        if img_file:
            img_path = os.path.join(docs_dir, img_file)
            if os.path.exists(img_path):
                try:
                    doc.add_picture(img_path, width=Inches(6.0))
                    p = doc.add_paragraph(f"Şəkil: {title_text}")
                    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
                    p.runs[0].italic = True
                except Exception as e:
                    doc.add_paragraph(f"[Şəkil xətası: {e}]")
            else:
                doc.add_paragraph(f"[Şəkil tapılmadı: {img_file} - Zəhmət olmasa dashboard işləyərkən capture scriptini işlədin]")

    # Save
    out_path = os.path.join(docs_dir, "SCADA_Presentation_and_Operator_Guide_AZ.docx")
    doc.save(out_path)
    
    print(f"Document generated successfully at:\n{out_path}")
    print(f"File size: {os.path.getsize(out_path)} bytes")

if __name__ == "__main__":
    main()
