import base64,os
F='/home/pannpers/dev/src/github.com/liverty-music/frontend/node_modules/@fontsource/'
b=lambda p:base64.b64encode(open(F+p,'rb').read()).decode()
s=open('src.html').read()
s=s.replace('@@RIGHTEOUS@@',b('righteous/files/righteous-latin-400-normal.woff2')).replace('@@ANTON@@',b('anton/files/anton-latin-400-normal.woff2')).replace('@@JS@@',open('app.js').read())
open('prototype.html','w').write(s);print(len(s))
