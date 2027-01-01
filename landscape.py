from PIL import Image,ImageDraw,ImageColor
import random,math
random.seed(42)
r=random.randint
w,h=460,132
im=Image.new('RGB',(w,h))
p=ImageDraw.Draw(im)
def col(s):return ImageColor.getrgb('#'+s)
def blend(a,b,q):return tuple(round(x+(y-x)*q) for x,y in zip(a,b))
def box(x,y,a,b,c):p.rectangle((x,y,a,b),col(c))
def line(x,y,a,b,c):p.line((x,y,a,b),col(c))
sx,sy=299,72
stops=[(0,'17113d'),(31,'432296'),(56,'9953ed'),(76,'f788d5'),(88,'ffb6ac'),(132,'452592')]
for (y0,c),(y1,d) in zip(stops,stops[1:]):
 for y in range(y0,y1):
  for x in range(w):
   v=blend(col(c),col(d),(y-y0)/(y1-y0))
   dist=math.hypot(x-sx,y-sy)
   im.putpixel((x,y),blend(v,col('ffb29d'),max(0,1-dist/76)**2*.92))
for i in range(195):
 x,y=r(90,w-2),r(1,62)
 c=random.choice(['ab89ff','846de9','f7dcff','6856cf'])
 box(x,y,x,y,c)
for x,y in [(200,32),(238,17),(343,29),(424,14),(443,52),(266,40),(311,9),(178,55)]:
 line(x-1,y,x+1,y,'ebd9ff');line(x,y-2,x,y+2,'ebd9ff');box(x,y,x,y,'ffffff')
for x,y,n in [(279,16,22),(431,28,13),(208,14,9)]:
 for j in range(n):im.putpixel((x-j,y+j//2),blend(col('fff6fa'),im.getpixel((x-j,y+j//2)),j/n))
for y in range(52,93):
 a=int(math.sqrt(400-(y-72)**2))
 if y not in [74,79,83,86]:p.line((sx-a,y,sx+a,y),blend(col('fffde3'),col('ffad99'),(y-52)/41))
for x,y,n in [(384,40,86),(167,44,71),(217,58,47),(317,62,31),(243,71,40),(405,57,86),(156,67,80)]:
 for j in range(34):
  a=x+r(0,n);b=y-int(math.sin((a-x)/n*math.pi)*r(0,12))
  box(a,b,a+r(2,13),y,'9551df' if y>50 else '5e36bf')
 for j in range(17):
  a=x+r(-12,n);b=y-r(-3,4)
  line(a,b,a+r(3,22),b,random.choice(['e888eb','c06aee','b460ef']) if y>50 else '8652ec')
def tree(x,y,size,c):
 line(x,y-size,x,y,c)
 for k in range(2,size):
  a=int(k*.21*(.48+.52*(k%(size//4+1))/(size//4))+random.random())
  line(x-a,y-size+k,x+a,y-size+k,c)
def ridge(points,c,d,trees=0):
 for (x,Y),(x2,Z) in zip(points,points[1:]):
  for i in range(x,x2):
   y=int(Y+(Z-Y)*(i-x)/(x2-x)+math.sin(i*.5)*.8)+r(-1,1)
   line(i,y,i,132,c)
   if Z<Y and r(0,2):line(i,y,i,y+r(0,3),d)
   if trees and r(0,2)==1:tree(i,y+2,r(4,trees),c)
ridge([(0,72),(185,64),(210,73),(231,60),(251,81),(263,75),(286,87),(298,84),(311,88),(327,73),(332,76),(359,54),(386,81),(433,48),(460,56)],'9751d1','d875ef')
ridge([(0,72),(175,62),(202,81),(219,72),(227,79),(234,77),(260,90),(272,86),(303,95),(339,84),(371,68),(393,79),(427,61),(460,79)],'622bbc','a44edd')
box(0,94,w,132,'7345cf')
for y in range(94,h):
 a=(y-94)//3
 for j in range(14):
  x=r(180,w);line(x,y,x+r(2,18),y,random.choice(['ad67ec','563cc0','9160ed']))
 for j in range(5):
  x=sx+r(-10-a,8+a);line(x,y,x+r(2,10),y,random.choice(['ff9cca','ffbfbe','df80f1']))
ridge([(0,62),(180,70),(231,93),(257,95),(282,104),(305,138),(347,94),(390,86),(430,70),(460,76)],'392189','502ca1',8)
ridge([(0,60),(182,90),(232,104),(281,128),(298,140),(379,111),(418,89),(460,70)],'211451','362078',14)
for x,y,n in [(437,106,57),(455,97,69),(426,103,35),(215,103,40),(229,112,29),(188,98,53)]:tree(x,y,n,'140e36')
# outcrop
p.polygon([(315,105),(343,99),(375,98),(396,103),(460,86),(460,132),(342,132),(341,123),(327,121),(326,114),(315,112)],col('100c2a'))
for i in range(250):
 x=r(317,459);y=int(99+max(0,344-x)*.21+max(0,x-380)*-.12)
 a=r(0,20)
 line(x,y+a,x+r(1,9),y+a,random.choice(['2a1758','1c103e','452079']) if a<8 else '1b103a')
for x in range(315,460):
 y=int(99+max(0,344-x)*.21+max(0,x-380)*-.12)
 line(x,y-r(0,4),x,y,random.choice(['6730af','ac4bd4','51229c','391864']))
 if r(0,9)==1:line(x,y,x+2,y-r(4,8),'5d27a0')
# little explorer sprite
sprite=[
'                   oo              ',
'                  oppo             ',
'                  owoo             ',
'                  oo               ',
'                  oo               ',
'           ooooooooooooo           ',
'        oooowwwwwwwwwwwpoo         ',
'       owwwwwwwwwwwwpppppvo        ',
'      owwwpppppppppppppvvvvo       ',
'     owwpooooooooooppppvvvvvo      ',
'    owwpooaaaaaaaaoopppvvvvvo      ',
'    owpooalllaaaaaaoopvvvvvvo      ',
'    owpoalbaaaaaaaaaoovvvvvvo      ',
'    owpoaaaaccaaaaooooooovvvo      ',
'    owpoaaacccaaaoopppppooovo      ',
'    opooaaaccaaaaoopvvvvooovo      ',
'    opooaaaccaaaaoopvddvooovo      ',
'    opooaaaaaaaaaoopvddvoooo       ',
'     ovooaaaaaaaaoopvvvvooo        ',
'      ovooooooooooopppppoo         ',
'       oovvvvvvvvvvoooooo          ',
'        oooooooooooooooo           ',
'         offfffffrrrroo            ',
'        oorrffffrrrroorrrroo     oo',
'        oooooooooooooooffrrroooorro',
'       owpwwwpppvvvvooooofffffffoo ',
'       owppppppooooopppo  oooooo   ',
'    oooowpppppowwppovvvo           ',
'   owppoooppppowpppovvvo           ',
'  owpppvoovvvvopppvovvvo           ',
'  oppvvooovvvvopvvvovvvo           ',
'  ovvvooppoooooddddooooo           ',
'  oooooppppvvvoppppoooo            ',
'  owwoopppvvvvoovvoo               ',
'  oppvooooooo ooooo                ',
'  ovvvo                            ',
'  ooooo                            ']
pal=dict(o='100c2d',p='beaaff',w='fff2fb',v='7561cf',d='45368c',a='211a50',l='594ba9',b='927af6',c='80faff',f='ff796b',r='d83264')
for j,row in enumerate(sprite):
 for i,k in enumerate(row):
  if k!=' ':box(340+i,65+j,340+i,65+j,pal[k])
for i in range(36):
 x,y=r(380,459),r(81,122)
 box(x,y,x+1,y,random.choice(['9f51ec','5d2baa','ce65da']))
im.save('public/sky.png')
im.crop((342,69,370,87)).resize((280,180),0).save('public/bot.png')
