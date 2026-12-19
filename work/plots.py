from PIL import Image,ImageDraw,ImageFont
import json,csv,statistics as st
from pathlib import Path
teal='#007569';red='#c04e22';ink='#193750';blue='#4674a4'
def make(height):
 global im,pen
 im=Image.new('RGB',(1400,height),'white');pen=ImageDraw.Draw(im)
def text(x,y,s,c=ink,a='lm',sz=31):
 pen.text((x,y),str(s),font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',sz),fill=c,anchor=a)
def line(pts,c,w=5):pen.line(pts,fill=c,width=w)
def save(i):im.save('work/plot%d.png'%i)
def curve(vals,left,top,w,h,low,high,c,dots=False):
 pts=[(left+w*i/(len(vals)-1),top+h*(high-y)/(high-low)) for i,y in enumerate(vals)]
 line(pts,c)
 if dots:
  for x,y in pts:pen.ellipse((x-8,y-8,x+8,y+8),fill=c)
 return pts
J=json.load(open('work/summary.json',encoding='utf8'));G=J['report'][0];S=J['names'][:5]
E=json.load(open('work/examples.json',encoding='utf8'))
data=list(csv.reader(open('work/series.csv',encoding='utf-8-sig'),delimiter=';'))[1:]
make(780)
for i,name in enumerate(S):
 x=355 if i==4 else 88+i%2*686;y=51+i//2*257
 text(x,y-28,name)
 vals=[sum(map(int,r[3:]))/1000 for r in data if r[0]==name and r[1]=='21001']
 for v in [40,60,80,100]:
  yy=y+148*(100-v)/60;text(x-5,yy,v,a='rm',sz=23);line([(x,yy),(x+575,yy)],'#dce4ec',2)
 curve(vals,x,y,575,148,40,100,teal)
 for t in range(3):text(x+193*t,y+175,2023+t,sz=26)
save(1)
make(490)
for i,(c,t) in enumerate([(ink,'Факт'),(teal,'Общий прогноз'),(red,'По категориям')]):text(155+400*i,30,t,c)
for v in [48000,51000,54000,57000,60000]:
 y=93+315*(60000-v)/12000;text(104,y,v,a='rm',sz=26);line([(120,y),(1330,y)],'#dce4ec',2)
for k,c in [('y',ink),('d',teal),('c',red)]:
 for i,(x,y) in enumerate(curve([r[k] for r in E[2][0]['test']],120,93,1210,315,48000,60000,c,True)):text(x,450,['Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'][i],a='mm',sz=26)
save(2)
make(455)
for k,(labels,values,title) in enumerate([([2,3,6],G['avg']['raw'][1:4],'Длина окна, мес.'),(['0,2','0,3','0,5','0,8'],G['avg']['raw'][5:9],'Коэффициент сглаживания')]):
 x=115+697*k
 text(x,30,title)
 for v in [2600,2800,3000,3200]:
  yy=95+285*(3200-v)/600;text(x-12,yy,v,a='rm',sz=25);line([(x,yy),(x+525,yy)],'#dce4ec',2)
 for (xx,y),v,l in zip(curve(values,x,95,525,285,2600,3200,teal,True),values,labels):
  text(xx,y-25,round(v),a='mm',sz=28);text(xx,422,l,a='mm')
save(3)
make(545)
text(385,30,'Общий прогноз',blue);text(775,30,'По категориям',teal)
for i,g in enumerate(G['groups'][:5]):
 y=i*94+105;text(8,y,S[i],sz=28)
 for j,c in enumerate([blue,teal]):
  v=g['mae'][j];w=v/4600*875;yy=y-18+j*36
  pen.rectangle((370,yy-14,370+w,yy+28),fill=c) if False else pen.rectangle((370,yy-14,370+w,yy+14),fill=c)
  text(385+w,yy,round(v),sz=26)
save(4)
make(480)
for x,t,c in [(365,'Точнее по статьям',teal),(840,'Точнее общий прогноз',blue)]:text(x,35,t,c)
for i,g in enumerate(G['groups'][:5]):
 y=108+i*80;text(10,y,S[i],sz=28);x=370
 for n,c in zip([g['wins'],g['losses']],[teal,blue]):
  pen.rectangle((x,y-26,x+n*16,y+26),fill=c);text(x+n*8,y,n,'white','mm',28);x+=16*n
save(5)
