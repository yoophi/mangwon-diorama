import requests,json,openpyxl
r=[r for r in json.load(open('traffic'))['rows'] if r.get('apndFileNm')][-1]
print(r['apndFileNm'])
x=requests.post('https://topis.seoul.go.kr/downloadFileRefRoom.do',data={k:r[k] for k in ['apndFileNm','apndFilePathNm','bdwrSeq','blbdDivCd']})
open('traffic.xlsx','wb').write(x.content)
s=openpyxl.load_workbook('traffic.xlsx',read_only=True,data_only=True)
print(s.sheetnames)
for row in s.active.iter_rows(max_row=5,values_only=True):print(row[:11])
