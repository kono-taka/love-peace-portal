q=open('template2.html').read()
for k,f in [('DATA','data.js'),('I18N','i18n.js'),('NET','net.js'),('IMGS','images.js'),('DATES','dates.js'),('CHRONO','chrono.js'),('SONG','songriver.js'),('TREATY','treaties.js'),('DAYS','days.js')]:
    q=q.replace('/*__%s__*/'%k,open(f).read())
open('portal.html','w').write(q)
