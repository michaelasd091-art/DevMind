"""Execute na raiz com ReportLab e fontes DejaVu instaladas."""
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics as fonts
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

repo='https://github.com/michaelasd091-art/DevMind'
for name,variant in (('regular',''),('bold','-Bold'),('mono','Mono')):
    fonts.registerFont(TTFont(name,'/usr/share/fonts/truetype/dejavu/DejaVuSans'+variant+'.ttf'))
pdf=canvas.Canvas("docs/DevMind.pdf",pagesize=(600,840))
pdf.setTitle('DevMind • Python e JavaScript no Android')
pdf.setAuthor('DevMind')
def label(x,y,value,size,face='regular',color='#f3f1ff'):
    pdf.setFont(face,size)
    pdf.setFillColor(HexColor(color))
    pdf.drawString(x,y,value)
    assert x+fonts.stringWidth(value,face,size)<600,value

pdf.setFillColor(HexColor('#101015'))
pdf.rect(0,0,600,840,fill=1,stroke=0)
pdf.drawImage("public/sky.png",0,668,600,172)
pdf.saveState()
pdf.setFillColor(HexColor('#120d27'))
pdf.setFillAlpha(0.054)
for x in range(215,355,8):
    pdf.rect(0,668,x,172,fill=1,stroke=0)
pdf.restoreState()
label(30,790,"DevMind",37,'bold')
label(32,763,"Python e JavaScript no Android",13,'bold')
label(32,739,"Versão 1.1.0  /  Código aberto",11,'mono','#ede2ff')
label(30,623,'Aprenda programando, mesmo sem internet.',20,'bold')
pdf.drawImage('docs/editor.png',28,155,200,433)
def section(y,heading,lines):
    label(250,y,heading,14,'bold','#baa0ff')
    for i,line in enumerate(lines):
        label(250,y-22-i*16,line,10.8,'regular','#e1deed')
section(565,"Experimente a IDE",[
    "Digite def dobro(n): e pressione Enter. O editor",
    "recua a próxima linha em quatro espaços.",
    "Escreva return n * 2 e chame a função fora",
    "do bloco com print(dobro(21)). A saída será 42."])
section(450,"Encontre e corrija erros",[
    "Se faltar um sinal de dois-pontos, o editor pode",
    "sugerir a correção. Para voltar a uma solução",
    "que funcionou, toque no ícone de histórico."])
section(349,"Escolha o que revisar",[
    "São 18 lições e três projetos com testes.",
    "O orientador usa suas tentativas e, se você",
    "quiser, as dúvidas de conversas importadas.",
    "A análise acontece no próprio aparelho."])
section(235,"Contribua pelo GitHub",[
    "Relate um erro com um exemplo curto ou envie",
    "uma melhoria com um teste. Use dados fictícios",
    "e mantenha suas conversas fora do repositório."])
pdf.setFillColor(HexColor('#211c36'))
pdf.rect(0,0,600,135,fill=1,stroke=0)
label(30,105,"Android 9 ou superior com WebView atualizado",11,'bold')
for x,name,url in [(30,'Baixar APK',repo+'/raw/downloads/DevMind-1.1.0.apk'),(172,'Ver código',repo),(314,'Contribuir',repo+'/blob/main/CONTRIBUTING.md')]:
    pdf.setFillColor(HexColor('#bea6ff'))
    pdf.roundRect(x,53,128,34,7,fill=1,stroke=0)
    label(x+64-fonts.stringWidth(name,'bold',11)/2,66,name,11,'bold','#21113e')
    pdf.linkURL(url,(x,53,x+128,87),relative=0)
label(30,24,repo[8:],10,'mono')
pdf.setFillColor(HexColor('#ffffff'))
pdf.rect(470,18,100,100,fill=1,stroke=0)
qr=QrCodeWidget(repo,barWidth=100,barHeight=100)
drawing=Drawing(100,100)
drawing.add(qr)
renderPDF.draw(drawing,pdf,470,18)
pdf.linkURL(repo,(470,18,570,118),relative=0)
pdf.showPage()
pdf.save()
