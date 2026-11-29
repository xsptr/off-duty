import secrets, json, argparse, datetime
p=argparse.ArgumentParser();p.add_argument('--count',type=int,default=10);p.add_argument('--days',type=int,default=7);a=p.parse_args()
assert 1<=a.count<=100 and a.days>0
expires=int((datetime.datetime.now(datetime.timezone.utc)+datetime.timedelta(days=a.days)).timestamp()*1000)
codes=set()
while len(codes)<a.count: codes.add(''.join(str(secrets.randbelow(10)) for _ in range(12)))
print(json.dumps({c:{'active':True,'expiresAt':expires} for c in sorted(codes)},indent=2))
