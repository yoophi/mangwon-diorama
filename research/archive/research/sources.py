from bs4 import BeautifulSoup
from concurrent.futures import ThreadPoolExecutor
import requests,re
s=BeautifulSoup(open('photo.html'),'html.parser')
urls={'haru':'https://harufilm.com/202','qs':'https://korean.visitseoul.net/restaurants/QsDakgangjeong/KOPdwfv4f','adhouse':'https://bizsurfing.com/n/10619272/아드하우스-빈티지샵'}
for row in s.select('tr'):
 if '망원동' in row.text or '망원점' in row.text or '망리단길' in row.text:
  print(row.get_text(strip=True)[:110]);a=row.select_one('a[href*="locations"]')
  if a:urls[a['href'].split('/')[-2]]='https://photobooth.joelin.cc'+a['href']
def job(item):
 name,url=item
 t=requests.get(url,timeout=15).content.decode('utf-8','replace')
 open(name+'.html','w').write(t)
 print(name,url,list(dict.fromkeys(re.findall(r'(?:37\.55\d{3,}|126\.90\d{3,})',t)))[:8],re.findall('마포구 [^<>]{2,28}',t)[:2])
with ThreadPoolExecutor(5) as e:list(e.map(job,urls.items()))
