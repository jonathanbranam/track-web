import json, urllib.request, http.cookiejar
B='http://localhost:3200/api'
class P:
    def __init__(s,name,pw,uid):
        s.name,s.uid=name,uid
        s.o=urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        st,_=s('POST','/auth/login',{'email':f'{name}@example.com','password':pw}); assert st==200,(name,st)
    def __call__(s,m,p,body=None):
        r=urllib.request.Request(B+p,method=m,data=None if body is None else json.dumps(body).encode(),headers={'content-type':'application/json'})
        try:
            with s.o.open(r) as f: st,t=f.status,f.read().decode()
        except urllib.error.HTTPError as e: st,t=e.code,e.read().decode()
        try: return st,json.loads(t)
        except ValueError: return st,t
def players(): return P('preview','preview',1),P('alice','alice',3),P('bob','bob',4)
