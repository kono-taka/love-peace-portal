// Additional languages. Order of CATK, REGK, CTRK, MEDK must match the keys below.
const LANGS=[["ja","日本語"],["en","English"],["zh","中文"],["ko","한국어"],["es","Español"],["fr","Français"],["pt","Português"],["ar","العربية"]];
const CATK=["research","history","thought","person","music","art","place","org","treaty","day","words","symbol","edu","sport","law","everyday","survey","observe"];
const REGK=["AS","ME","EU","AF","NA","LA","OC"];
const CTRK=["CN","IN","IL","JP","CH","NL","DE","RU","US","AT","LT","ZA","AF","KE","PK","FR","GB","CA","JM","AR","NO","IS","SY","CO","AU","IT","BE","LV","GR","CR"];
const MEDK=["text","person","audio","place","org","event","image","video"];
const X={
zh:{
 cats:["学术研究","历史","思想·宗教·神话","人物","音乐","艺术·文化","场所","活动·组织","条约·协议·宣言","纪念日·节日·仪式","词语·谚语·问候","象征","教育·儿童","体育","法律·政策","日常中的和平","舆论·意识调查","定点观测（新闻·社交媒体）"],
 regs:["亚洲","中东","欧洲","非洲","北美","拉丁美洲","大洋洲"],
 ctry:["中国","印度","以色列","日本","瑞士","荷兰","德国","俄罗斯","美国","奥地利","立陶宛","南非","阿富汗","肯尼亚","巴基斯坦","法国","英国","加拿大","牙买加","阿根廷","挪威","冰岛","叙利亚","哥伦比亚","澳大利亚","意大利","比利时","拉脱维亚","希腊","哥斯达黎加"],
 media:["文本","人物","音乐","场所","组织","事件","图像","影像"],
 locale:"zh-CN",year:(y,a)=>(a?"约":"")+(y<0?`公元前${-y}`:`${y}`)+"年",bce:"公元前",
 T:{navTime:"时间",navPlace:"地区",navCat:"类别",navExplore:"探索",navPolicy:"编辑方针",navMethod:"计数方法",
  lede:"从世界各地收集的，人类与 LOVE & PEACE 的痕迹",
  note:"试用版。条目为根据公开资料（主要是维基百科）手工整理的样本，全部未经核实。",
  kTotal:"收录条目",uItems:"条",kPeace:"标签「和平」",kLove:"标签「爱」",kCountries:"国家·地区",
  hTime:"时间",mTime:"按代表年份计数。区间宽度不等。",hPlace:"地区",mPlace:"按代表地点计数。分布偏差也包含收集的偏差。",
  regions:"按地区",countries:"按国家·地区（前8）",hCat:"类别",mCat:"共18类。0表示尚未收集。",mvp:"MVP范围",
  hExp:"探索",mExp:"依次按类别、年代、地区筛选。每页50条。",all:"全部",pickCat:"类别",pickPeriod:"年代",pickRegion:"地区",
  search:"搜索",searchPh:"搜索名称和摘要",sort:"排序",reset:"清除条件",
  sorts:{year:"年份从早到晚",yearDesc:"年份从晚到早",name:"名称"},
  prompt:"选择类别或进行搜索后将显示列表。",none:"没有符合条件的条目。",range:(a,b,t)=>`${a}–${b} / 共${t}条`,
  tagP:"和平",tagL:"爱",unverified:"未核实",source:"出处",fallback:"英文原文",
  hPol:"编辑方针",polNote:"以积极的一面为中心，并不等于排除不便的事实。例如介绍知览时，不隐藏战争的惨烈与历史背景，而是关注这段记忆如何作为走向和平的意志被传承下来。",
  pol:[["以对和平的渴望为中心","主角不是战争本身，而是人类希望、思考并实践和平的种种努力。"],["积累事实","与其寻求对思想的认同，不如提供可供查证的事实。"],["跨越时代与国界","不偏向特定的国家、宗教或思想。"],["横跨学术与文化","论文、音乐、电影和市民活动都在收录范围内。"],["确保可验证性","明示出处、原典、调查方法和权利信息。"],["承认和平的多样性","非暴力、威慑、共存、公正、对话等不同的和平观都予以收录。"]],
  hDef:"计数方法",defs:[["条目","思想、作品、场所、协议、组织、人物、事件等，每一项面向和平或爱的努力计为1条。"],["标签","「和平」与「爱」（包括恋爱、家庭之爱、邻人之爱）。两者兼有时分别计数。"],["代表年份","作品为发表年，人物为代表性活动之年，场所为开放年，组织为成立年。古代为推定值。"],["代表地点","发表、成立或事件发生的地点。国名按现今国界表示。"],["核实状态","未核实指编辑尚未确认出处与媒体类型。内容的好坏不在核实范围内。"],["不收录的内容","仅限垃圾信息、违法内容和含有个人信息的内容。"]],
  foot:"LOVE & PEACE PORTAL 试用版 0.3",asof:d=>`截至 ${d}`}},
ko:{
 cats:["학술 연구","역사","사상·종교·신화","인물","음악","예술·문화","장소","활동·조직","조약·합의·선언","기념일·축제·의식","말·속담·인사","상징","교육·어린이","스포츠","법·정책","일상 속의 평화","여론·의식 조사","정점 관측(뉴스·SNS)"],
 regs:["아시아","중동","유럽","아프리카","북미","중남미","오세아니아"],
 ctry:["중국","인도","이스라엘","일본","스위스","네덜란드","독일","러시아","미국","오스트리아","리투아니아","남아프리카 공화국","아프가니스탄","케냐","파키스탄","프랑스","영국","캐나다","자메이카","아르헨티나","노르웨이","아이슬란드","시리아","콜롬비아","오스트레일리아","이탈리아","벨기에","라트비아","그리스","코스타리카"],
 media:["문서","인물","음악","장소","조직","사건","이미지","영상"],
 locale:"ko-KR",year:(y,a)=>(y<0?`기원전 ${-y}`:`${y}`)+"년"+(a?"경":""),bce:"기원전",
 T:{navTime:"시간",navPlace:"지역",navCat:"카테고리",navExplore:"찾기",navPolicy:"편집 방침",navMethod:"집계 방법",
  lede:"세계 곳곳에서 모은, 인류와 LOVE & PEACE의 흔적",
  note:"시험판. 항목은 공개 자료(주로 위키백과)를 바탕으로 직접 만든 견본이며 모두 미확인 상태입니다.",
  kTotal:"수록 항목",uItems:"건",kPeace:"태그 「평화」",kLove:"태그 「사랑」",kCountries:"국가·지역",
  hTime:"시간",mTime:"대표 연도로 집계. 구간 폭은 일정하지 않음.",hPlace:"지역",mPlace:"대표 지점으로 집계. 편중에는 수집의 편중도 포함됨.",
  regions:"지역별",countries:"국가·지역별(상위 8)",hCat:"카테고리",mCat:"18개 카테고리. 0건은 미수집.",mvp:"MVP 대상",
  hExp:"찾기",mExp:"카테고리, 연대, 지역 순으로 좁혀 들어간다. 1페이지 50건.",all:"전체",pickCat:"카테고리",pickPeriod:"연대",pickRegion:"지역",
  search:"검색",searchPh:"이름·요약 검색",sort:"정렬",reset:"조건 해제",
  sorts:{year:"오래된 순",yearDesc:"최신 순",name:"이름 순"},
  prompt:"카테고리를 고르거나 검색하면 목록이 표시됩니다.",none:"해당하는 항목이 없습니다.",range:(a,b,t)=>`${a}–${b} / 전체 ${t}건`,
  tagP:"평화",tagL:"사랑",unverified:"미확인",source:"출처",fallback:"영어 원문",
  hPol:"편집 방침",polNote:"긍정적인 측면을 중심에 두는 것과 불편한 사실을 배제하는 것은 다르다. 예를 들어 지란을 다룬다면 전쟁의 참상이나 역사적 배경을 감추지 않고, 그 기억이 어떻게 평화를 향한 의지로 이어지고 있는지에 주목한다.",
  pol:[["평화에 대한 희구를 중심에 둔다","전쟁 그 자체가 아니라 평화를 바라고, 생각하고, 실천한 인류의 활동을 주인공으로 삼는다."],["사실을 축적한다","사상에 대한 찬동을 구하기보다 참조 가능한 사실을 제시한다."],["시대와 국경을 넘는다","특정 국가, 종교, 사상에 치우치지 않는다."],["학문과 문화를 가로지른다","논문도 음악도 영화도 시민 활동도 다룬다."],["검증 가능성을 담보한다","출처·원전·조사 방법·권리 정보를 명시한다."],["평화의 다양성을 인정한다","비폭력, 억지, 공존, 공정, 대화 등 서로 다른 평화관도 다룬다."]],
  hDef:"집계 방법",defs:[["항목","사상, 작품, 장소, 합의, 조직, 인물, 사건 등 평화나 사랑을 향한 활동 하나를 1건으로 센다."],["태그","「평화」와 「사랑」(연애·가족애·이웃 사랑 포함). 둘 다 붙은 항목은 양쪽에 센다."],["대표 연도","작품은 발표 연도, 인물은 대표적인 활동 연도, 장소는 개설 연도, 조직은 설립 연도. 고대는 추정치."],["대표 지점","발표·설립·사건이 일어난 장소. 국가명은 현재 국경 기준."],["확인 상태","미확인은 편집자가 출처와 미디어 종류를 아직 확인하지 않은 것. 내용의 좋고 나쁨은 확인하지 않는다."],["수록하지 않는 것","스팸, 불법인 것, 개인정보를 포함한 것뿐."]],
  foot:"LOVE & PEACE PORTAL 시험판 0.3",asof:d=>`${d} 기준`}},
es:{
 cats:["Investigación","Historia","Pensamiento, religión y mito","Personas","Música","Arte y cultura","Lugares","Movimientos y organizaciones","Tratados y declaraciones","Días y ceremonias","Palabras y saludos","Símbolos","Educación e infancia","Deporte","Leyes y políticas","Paz cotidiana","Encuestas","Observación diaria"],
 regs:["Asia","Oriente Medio","Europa","África","América del Norte","América Latina","Oceanía"],
 ctry:["China","India","Israel","Japón","Suiza","Países Bajos","Alemania","Rusia","Estados Unidos","Austria","Lituania","Sudáfrica","Afganistán","Kenia","Pakistán","Francia","Reino Unido","Canadá","Jamaica","Argentina","Noruega","Islandia","Siria","Colombia","Australia","Italia","Bélgica","Letonia","Grecia","Costa Rica"],
 media:["Texto","Persona","Música","Lugar","Organización","Hecho","Imagen","Vídeo"],
 locale:"es-ES",year:(y,a)=>(a?"c. ":"")+(y<0?`${-y} a. C.`:`${y}`),bce:"a. C.",
 T:{navTime:"Tiempo",navPlace:"Lugar",navCat:"Categorías",navExplore:"Explorar",navPolicy:"Política editorial",navMethod:"Método",
  lede:"Huellas de la humanidad y LOVE & PEACE, reunidas de todo el mundo",
  note:"Prototipo. Las entradas son muestras elaboradas a mano a partir de fuentes públicas (sobre todo Wikipedia). Ninguna está verificada.",
  kTotal:"Entradas",uItems:"",kPeace:"Etiqueta paz",kLove:"Etiqueta amor",kCountries:"Países",
  hTime:"Tiempo",mTime:"Se cuenta por año de referencia. Los intervalos no tienen la misma amplitud.",hPlace:"Lugar",mPlace:"Se cuenta por lugar de referencia. El sesgo incluye el sesgo de la recopilación.",
  regions:"Por región",countries:"Por país (8 primeros)",hCat:"Categorías",mCat:"18 categorías. 0 significa aún no recopilado.",mvp:"Alcance MVP",
  hExp:"Explorar",mExp:"Filtrar por categoría, periodo y región. 50 por página.",all:"Todo",pickCat:"Categoría",pickPeriod:"Periodo",pickRegion:"Región",
  search:"Buscar",searchPh:"Buscar nombres y resúmenes",sort:"Orden",reset:"Borrar filtros",
  sorts:{year:"Más antiguas primero",yearDesc:"Más recientes primero",name:"Nombre"},
  prompt:"Elige una categoría o busca para ver la lista.",none:"No hay entradas que coincidan.",range:(a,b,t)=>`${a}–${b} de ${t}`,
  tagP:"Paz",tagL:"Amor",unverified:"Sin verificar",source:"Fuente",fallback:"Original en inglés",
  hPol:"Política editorial",polNote:"Centrarse en lo positivo no es lo mismo que excluir los hechos incómodos. Al tratar Chiran, por ejemplo, no se oculta el horror de la guerra ni su contexto histórico, sino que se observa cómo esa memoria se transmite como voluntad de paz.",
  pol:[["Poner en el centro el anhelo de paz","El tema no es la guerra en sí, sino lo que la humanidad hizo para desear, pensar y practicar la paz."],["Acumular hechos","Presentar hechos verificables en lugar de pedir adhesión a una idea."],["Cruzar épocas y fronteras","No favorecer a ninguna nación, religión o ideología."],["Unir ciencia y cultura","Artículos, música, cine y acción ciudadana entran por igual."],["Garantizar la verificabilidad","Indicar fuente, original, método de investigación y derechos."],["Aceptar la diversidad de la paz","No violencia, disuasión, convivencia, justicia, diálogo: se incluyen distintas visiones de la paz."]],
  hDef:"Método",defs:[["Entrada","Cada obra, idea, lugar, acuerdo, organización, persona o hecho orientado a la paz o al amor cuenta como una."],["Etiquetas","Paz y amor (romántico, familiar y al prójimo). Una entrada con ambas cuenta en las dos."],["Año de referencia","Obras: publicación. Personas: un acto representativo. Lugares: apertura. Organizaciones: fundación. Las fechas antiguas son estimaciones."],["Lugar de referencia","Donde se publicó, fundó u ocurrió. Los países siguen las fronteras actuales."],["Estado","Sin verificar significa que un editor aún no ha comprobado la fuente y el tipo de medio. El contenido nunca se juzga."],["Exclusiones","Solo spam, material ilegal e información personal."]],
  foot:"LOVE & PEACE PORTAL prototipo 0.3",asof:d=>`A ${d}`}},
fr:{
 cats:["Recherche","Histoire","Pensée, religion et mythe","Personnes","Musique","Arts et culture","Lieux","Mouvements et organisations","Traités et déclarations","Journées et cérémonies","Mots et salutations","Symboles","Éducation et enfance","Sport","Droit et politiques","Paix au quotidien","Enquêtes d'opinion","Observation quotidienne"],
 regs:["Asie","Moyen-Orient","Europe","Afrique","Amérique du Nord","Amérique latine","Océanie"],
 ctry:["Chine","Inde","Israël","Japon","Suisse","Pays-Bas","Allemagne","Russie","États-Unis","Autriche","Lituanie","Afrique du Sud","Afghanistan","Kenya","Pakistan","France","Royaume-Uni","Canada","Jamaïque","Argentine","Norvège","Islande","Syrie","Colombie","Australie","Italie","Belgique","Lettonie","Grèce","Costa Rica"],
 media:["Texte","Personne","Musique","Lieu","Organisation","Événement","Image","Vidéo"],
 locale:"fr-FR",year:(y,a)=>(a?"v. ":"")+(y<0?`${-y} av. J.-C.`:`${y}`),bce:"av. J.-C.",
 T:{navTime:"Temps",navPlace:"Lieux",navCat:"Catégories",navExplore:"Explorer",navPolicy:"Ligne éditoriale",navMethod:"Méthode",
  lede:"Traces de l'humanité et de LOVE & PEACE, rassemblées dans le monde entier",
  note:"Prototype. Les entrées sont des exemples rédigés à la main à partir de sources publiques (surtout Wikipédia). Aucune n'est vérifiée.",
  kTotal:"Entrées",uItems:"",kPeace:"Étiquette paix",kLove:"Étiquette amour",kCountries:"Pays",
  hTime:"Temps",mTime:"Compté par année de référence. Les intervalles sont de largeur inégale.",hPlace:"Lieux",mPlace:"Compté par lieu de référence. Le déséquilibre inclut celui de la collecte.",
  regions:"Par région",countries:"Par pays (8 premiers)",hCat:"Catégories",mCat:"18 catégories. 0 signifie pas encore collecté.",mvp:"Périmètre MVP",
  hExp:"Explorer",mExp:"Affiner par catégorie, période puis région. 50 par page.",all:"Tout",pickCat:"Catégorie",pickPeriod:"Période",pickRegion:"Région",
  search:"Rechercher",searchPh:"Rechercher noms et résumés",sort:"Ordre",reset:"Effacer",
  sorts:{year:"Plus anciennes d'abord",yearDesc:"Plus récentes d'abord",name:"Nom"},
  prompt:"Choisissez une catégorie ou lancez une recherche pour afficher la liste.",none:"Aucune entrée ne correspond.",range:(a,b,t)=>`${a}–${b} sur ${t}`,
  tagP:"Paix",tagL:"Amour",unverified:"Non vérifié",source:"Source",fallback:"Original en anglais",
  hPol:"Ligne éditoriale",polNote:"Mettre l'accent sur le positif ne signifie pas écarter les faits dérangeants. Pour Chiran, par exemple, on ne cache ni l'horreur de la guerre ni son contexte historique ; on regarde comment cette mémoire se transmet comme une volonté de paix.",
  pol:[["Placer l'aspiration à la paix au centre","Le sujet n'est pas la guerre elle-même, mais ce que l'humanité a fait pour souhaiter, penser et pratiquer la paix."],["Accumuler des faits","Présenter des faits vérifiables plutôt que demander l'adhésion à une idée."],["Dépasser les époques et les frontières","Ne favoriser aucune nation, religion ou idéologie."],["Croiser savoirs et cultures","Articles, musique, cinéma et action citoyenne sont tous concernés."],["Garantir la vérifiabilité","Indiquer source, original, méthode d'enquête et droits."],["Reconnaître la diversité de la paix","Non-violence, dissuasion, coexistence, justice, dialogue : les différentes visions de la paix sont incluses."]],
  hDef:"Méthode",defs:[["Entrée","Chaque œuvre, idée, lieu, accord, organisation, personne ou événement tourné vers la paix ou l'amour compte pour un."],["Étiquettes","Paix et amour (amoureux, familial et envers le prochain). Une entrée avec les deux compte dans les deux."],["Année de référence","Œuvres : parution. Personnes : un acte représentatif. Lieux : ouverture. Organisations : fondation. Les dates anciennes sont estimées."],["Lieu de référence","Où l'entrée a été publiée, fondée ou a eu lieu. Les pays suivent les frontières actuelles."],["Statut","Non vérifié : un éditeur n'a pas encore contrôlé la source et le type de média. Le contenu n'est jamais jugé."],["Exclusions","Uniquement le spam, les contenus illégaux et les informations personnelles."]],
  foot:"LOVE & PEACE PORTAL prototype 0.3",asof:d=>`Au ${d}`}},
pt:{
 cats:["Pesquisa","História","Pensamento, religião e mito","Pessoas","Música","Arte e cultura","Lugares","Movimentos e organizações","Tratados e declarações","Datas e cerimônias","Palavras e saudações","Símbolos","Educação e infância","Esporte","Leis e políticas","Paz no cotidiano","Pesquisas de opinião","Observação diária"],
 regs:["Ásia","Oriente Médio","Europa","África","América do Norte","América Latina","Oceania"],
 ctry:["China","Índia","Israel","Japão","Suíça","Países Baixos","Alemanha","Rússia","Estados Unidos","Áustria","Lituânia","África do Sul","Afeganistão","Quênia","Paquistão","França","Reino Unido","Canadá","Jamaica","Argentina","Noruega","Islândia","Síria","Colômbia","Austrália","Itália","Bélgica","Letônia","Grécia","Costa Rica"],
 media:["Texto","Pessoa","Música","Lugar","Organização","Evento","Imagem","Vídeo"],
 locale:"pt-BR",year:(y,a)=>(a?"c. ":"")+(y<0?`${-y} a.C.`:`${y}`),bce:"a.C.",
 T:{navTime:"Tempo",navPlace:"Lugar",navCat:"Categorias",navExplore:"Explorar",navPolicy:"Política editorial",navMethod:"Método",
  lede:"Vestígios da humanidade e LOVE & PEACE, reunidos do mundo todo",
  note:"Protótipo. As entradas são amostras feitas à mão a partir de fontes públicas (principalmente a Wikipédia). Nenhuma foi verificada.",
  kTotal:"Entradas",uItems:"",kPeace:"Etiqueta paz",kLove:"Etiqueta amor",kCountries:"Países",
  hTime:"Tempo",mTime:"Contado pelo ano de referência. Os intervalos têm larguras diferentes.",hPlace:"Lugar",mPlace:"Contado pelo local de referência. O desequilíbrio inclui o da coleta.",
  regions:"Por região",countries:"Por país (8 primeiros)",hCat:"Categorias",mCat:"18 categorias. 0 significa ainda não coletado.",mvp:"Escopo do MVP",
  hExp:"Explorar",mExp:"Filtre por categoria, período e região. 50 por página.",all:"Tudo",pickCat:"Categoria",pickPeriod:"Período",pickRegion:"Região",
  search:"Buscar",searchPh:"Buscar nomes e resumos",sort:"Ordem",reset:"Limpar filtros",
  sorts:{year:"Mais antigas primeiro",yearDesc:"Mais recentes primeiro",name:"Nome"},
  prompt:"Escolha uma categoria ou faça uma busca para ver a lista.",none:"Nenhuma entrada corresponde.",range:(a,b,t)=>`${a}–${b} de ${t}`,
  tagP:"Paz",tagL:"Amor",unverified:"Não verificado",source:"Fonte",fallback:"Original em inglês",
  hPol:"Política editorial",polNote:"Dar centralidade ao lado positivo não é o mesmo que excluir fatos incômodos. Ao tratar de Chiran, por exemplo, não se esconde o horror da guerra nem seu contexto histórico; observa-se como essa memória é transmitida como vontade de paz.",
  pol:[["Pôr o anseio pela paz no centro","O tema não é a guerra em si, mas o que a humanidade fez para desejar, pensar e praticar a paz."],["Acumular fatos","Apresentar fatos verificáveis em vez de pedir adesão a uma ideia."],["Atravessar épocas e fronteiras","Não favorecer nenhuma nação, religião ou ideologia."],["Unir ciência e cultura","Artigos, música, cinema e ação cidadã entram igualmente."],["Garantir a verificabilidade","Indicar fonte, original, método de pesquisa e direitos."],["Reconhecer a diversidade da paz","Não violência, dissuasão, convivência, justiça, diálogo: diferentes visões de paz são incluídas."]],
  hDef:"Método",defs:[["Entrada","Cada obra, ideia, lugar, acordo, organização, pessoa ou evento voltado à paz ou ao amor conta como um."],["Etiquetas","Paz e amor (romântico, familiar e ao próximo). Uma entrada com as duas conta nas duas."],["Ano de referência","Obras: lançamento. Pessoas: um ato representativo. Lugares: abertura. Organizações: fundação. Datas antigas são estimativas."],["Local de referência","Onde foi lançado, fundado ou ocorreu. Os países seguem as fronteiras atuais."],["Status","Não verificado significa que um editor ainda não conferiu a fonte e o tipo de mídia. O conteúdo nunca é julgado."],["Exclusões","Apenas spam, material ilegal e informações pessoais."]],
  foot:"LOVE & PEACE PORTAL protótipo 0.3",asof:d=>`Em ${d}`}},
ar:{
 cats:["البحث الأكاديمي","التاريخ","الفكر والدين والأساطير","الأشخاص","الموسيقى","الفن والثقافة","الأماكن","الحركات والمنظمات","المعاهدات والاتفاقات والإعلانات","الأيام والاحتفالات والطقوس","الكلمات والأمثال والتحيات","الرموز","التعليم والأطفال","الرياضة","القوانين والسياسات","السلام في الحياة اليومية","استطلاعات الرأي","الرصد اليومي"],
 regs:["آسيا","الشرق الأوسط","أوروبا","أفريقيا","أمريكا الشمالية","أمريكا اللاتينية","أوقيانوسيا"],
 ctry:["الصين","الهند","إسرائيل","اليابان","سويسرا","هولندا","ألمانيا","روسيا","الولايات المتحدة","النمسا","ليتوانيا","جنوب أفريقيا","أفغانستان","كينيا","باكستان","فرنسا","المملكة المتحدة","كندا","جامايكا","الأرجنتين","النرويج","آيسلندا","سوريا","كولومبيا","أستراليا","إيطاليا","بلجيكا","لاتفيا","اليونان","كوستاريكا"],
 media:["نص","شخص","موسيقى","مكان","منظمة","حدث","صورة","فيديو"],
 locale:"ar-u-nu-latn",dir:"rtl",year:(y,a)=>(a?"حوالي ":"")+(y<0?`${-y} ق.م`:`${y}`),bce:"ق.م",
 T:{navTime:"الزمن",navPlace:"المكان",navCat:"الفئات",navExplore:"استكشاف",navPolicy:"السياسة التحريرية",navMethod:"طريقة العدّ",
  lede:"آثار البشرية و LOVE & PEACE، جُمعت من أنحاء العالم",
  note:"نسخة تجريبية. المداخل عينات أُعدّت يدويًا من مصادر عامة (ويكيبيديا أساسًا)، ولم يُتحقق من أي منها.",
  kTotal:"المداخل",uItems:"",kPeace:"وسم السلام",kLove:"وسم الحب",kCountries:"البلدان",
  hTime:"الزمن",mTime:"العدّ حسب السنة المرجعية. الفترات غير متساوية العرض.",hPlace:"المكان",mPlace:"العدّ حسب الموقع المرجعي. يشمل التفاوت تفاوت الجمع أيضًا.",
  regions:"حسب المنطقة",countries:"حسب البلد (أعلى 8)",hCat:"الفئات",mCat:"18 فئة. الصفر يعني لم يُجمع بعد.",mvp:"نطاق النسخة الأولى",
  hExp:"استكشاف",mExp:"التصفية حسب الفئة ثم الفترة ثم المنطقة. 50 في كل صفحة.",all:"الكل",pickCat:"الفئة",pickPeriod:"الفترة",pickRegion:"المنطقة",
  search:"بحث",searchPh:"ابحث في الأسماء والملخصات",sort:"الترتيب",reset:"مسح الشروط",
  sorts:{year:"الأقدم أولًا",yearDesc:"الأحدث أولًا",name:"الاسم"},
  prompt:"اختر فئة أو ابحث لعرض القائمة.",none:"لا توجد مداخل مطابقة.",range:(a,b,t)=>`${a}–${b} من ${t}`,
  tagP:"سلام",tagL:"حب",unverified:"غير متحقق منه",source:"المصدر",fallback:"الأصل بالإنجليزية",
  hPol:"السياسة التحريرية",polNote:"التركيز على الجانب الإيجابي لا يعني استبعاد الحقائق غير المريحة. فعند تناول تشيران مثلًا، لا نخفي فظاعة الحرب ولا سياقها التاريخي، بل ننظر في كيفية نقل تلك الذاكرة بوصفها إرادة نحو السلام.",
  pol:[["وضع التطلع إلى السلام في المركز","الموضوع ليس الحرب ذاتها، بل ما فعله البشر ليتمنوا السلام ويفكروا فيه ويمارسوه."],["تراكم الحقائق","تقديم حقائق يمكن الرجوع إليها بدلًا من طلب تأييد فكرة ما."],["تجاوز العصور والحدود","عدم الانحياز إلى أمة أو دين أو فكر بعينه."],["الجمع بين العلم والثقافة","الأبحاث والموسيقى والأفلام والعمل المدني كلها ضمن النطاق."],["ضمان قابلية التحقق","ذكر المصدر والأصل وطريقة البحث ومعلومات الحقوق."],["الاعتراف بتنوع السلام","اللاعنف والردع والتعايش والعدالة والحوار: تُدرج تصورات السلام المختلفة."]],
  hDef:"طريقة العدّ",defs:[["المدخل","كل عمل أو فكرة أو مكان أو اتفاق أو منظمة أو شخص أو حدث موجّه نحو السلام أو الحب يُعدّ مدخلًا واحدًا."],["الوسوم","السلام والحب (العاطفي والعائلي وحب الجار). المدخل الذي يحمل الوسمين يُعدّ في كليهما."],["السنة المرجعية","الأعمال: سنة الصدور. الأشخاص: سنة عمل بارز. الأماكن: الافتتاح. المنظمات: التأسيس. التواريخ القديمة تقديرية."],["الموقع المرجعي","مكان الصدور أو التأسيس أو الحدث. أسماء البلدان بحسب الحدود الحالية."],["الحالة","غير متحقق منه تعني أن المحرر لم يراجع المصدر ونوع الوسيط بعد. لا يُحكم على المحتوى أبدًا."],["المستبعد","الرسائل المزعجة والمحتوى غير القانوني والمعلومات الشخصية فقط."]],
  foot:"LOVE & PEACE PORTAL نسخة تجريبية 0.3",asof:d=>`حتى ${d}`}}
};
// 2026-11-30: no counting by country/region, no peace/love tags (LOVE & PEACE is one). Time is the main axis.
const P={
ja:{kOldest:"最も古い記録",kNewest:"最も新しい記録",kSpan:"記録がまたぐ時間",uYears:"年",hPlace:"場所",mPlace:"国や地域で区切らず、各エントリの地点だけを示す。",mExp:"カテゴリ、年代の順に絞り込む。1ページ50件。",defLP:["LOVE & PEACE","平和と愛（恋愛・家族愛・隣人愛を含む）は分けずに1つとして扱う。"],defLoc:["地点","発表・設立・出来事の場所を座標で持つ。国や地域で区切って数えない。"]},
en:{kOldest:"Oldest record",kNewest:"Newest record",kSpan:"Time spanned",uYears:"years",hPlace:"Place",mPlace:"Each entry is shown as a point. Nothing is counted by country or region.",mExp:"Narrow by category, then period. 50 per page.",defLP:["LOVE & PEACE","Peace and love (romantic, family and neighbourly) are treated as one, not split apart."],defLoc:["Location","Where it was released, founded or took place, kept as coordinates. Nothing is counted by country or region."]},
zh:{kOldest:"最早的记录",kNewest:"最新的记录",kSpan:"跨越的时间",uYears:"年",hPlace:"地点",mPlace:"不按国家或地区划分，只显示各条目的地点。",mExp:"依次按类别、年代筛选。每页50条。",defLP:["LOVE & PEACE","和平与爱（包括恋爱、家庭之爱、邻人之爱）不加区分，视为一体。"],defLoc:["地点","以坐标记录发表、成立或事件发生的地点。不按国家或地区划分计数。"]},
ko:{kOldest:"가장 오래된 기록",kNewest:"가장 최근 기록",kSpan:"기록이 걸친 시간",uYears:"년",hPlace:"장소",mPlace:"국가나 지역으로 나누지 않고 각 항목의 지점만 보여 준다.",mExp:"카테고리, 연대 순으로 좁혀 들어간다. 1페이지 50건.",defLP:["LOVE & PEACE","평화와 사랑(연애·가족애·이웃 사랑 포함)을 나누지 않고 하나로 다룬다."],defLoc:["지점","발표·설립·사건의 장소를 좌표로 기록한다. 국가나 지역으로 나누어 세지 않는다."]},
es:{kOldest:"Registro más antiguo",kNewest:"Registro más reciente",kSpan:"Tiempo abarcado",uYears:"años",hPlace:"Lugar",mPlace:"Cada entrada es un punto. No se cuenta por país ni región.",mExp:"Filtrar por categoría y luego por periodo. 50 por página.",defLP:["LOVE & PEACE","La paz y el amor (romántico, familiar y al prójimo) se tratan como una sola cosa."],defLoc:["Ubicación","Dónde se publicó, fundó u ocurrió, guardado como coordenadas. No se cuenta por país ni región."]},
fr:{kOldest:"Plus ancien",kNewest:"Plus récent",kSpan:"Durée couverte",uYears:"ans",hPlace:"Lieux",mPlace:"Chaque entrée est un point. Rien n'est compté par pays ou région.",mExp:"Affiner par catégorie, puis par période. 50 par page.",defLP:["LOVE & PEACE","La paix et l'amour (amoureux, familial et envers le prochain) sont traités comme un tout."],defLoc:["Lieu","Où l'entrée a été publiée, fondée ou a eu lieu, sous forme de coordonnées. Rien n'est compté par pays ou région."]},
pt:{kOldest:"Registro mais antigo",kNewest:"Registro mais recente",kSpan:"Tempo abrangido",uYears:"anos",hPlace:"Lugar",mPlace:"Cada entrada é um ponto. Nada é contado por país ou região.",mExp:"Filtre por categoria e depois por período. 50 por página.",defLP:["LOVE & PEACE","Paz e amor (romântico, familiar e ao próximo) são tratados como uma só coisa."],defLoc:["Local","Onde foi lançado, fundado ou ocorreu, guardado como coordenadas. Nada é contado por país ou região."]},
ar:{kOldest:"أقدم سجل",kNewest:"أحدث سجل",kSpan:"المدة الزمنية",uYears:"سنة",hPlace:"المكان",mPlace:"كل مدخل نقطة على الخريطة. لا يُعدّ شيء حسب البلد أو المنطقة.",mExp:"التصفية حسب الفئة ثم الفترة. 50 في كل صفحة.",defLP:["LOVE & PEACE","يُعامل السلام والحب (العاطفي والعائلي وحب الجار) كشيء واحد دون فصل."],defLoc:["الموقع","مكان الصدور أو التأسيس أو الحدث، محفوظ كإحداثيات. لا يُعدّ شيء حسب البلد أو المنطقة."]}
};
const NETCAP={
ja:(n,c,l)=>`${n}件の記録と${c}の分野、${l}本のつながり。中心が古く、外側が新しい。円の面積は記録の数に比例するので、年の輪の間隔は、その時代に残っている記録の多さを表す。扇の広さは分野ごとの件数。扇の中の位置は、つながった記録どうしが引き合う計算で決まる。線は同じ場所、同じ出典、ノーベル平和賞、影響関係から引いている。輪が時代を通過すると、その年の記録が光り、つながる過去の記録へ信号を送る。点に触れると内容のプレビューが出る。押すと固定され、出典を開ける。`,
en:(n,c,l)=>`${n} records, ${c} fields, ${l} connections. Oldest at the centre, newest at the edge. Area is proportional to the number of records, so the spacing of the year rings shows how many records each era left. Each field's sector is sized by its count. Positions inside a sector come from a simulation in which linked records pull together. Lines join the same place, the same source, the Nobel Peace Prize and stated influences. As the ring passes through time, each record lights up and signals the older records it links to. Hover a point for a preview; select it to keep the preview open with its source link.`,
zh:(n,c,l)=>`${n}条记录、${c}个领域、${l}条连接。中心最早，外缘最新。圆的面积与记录数成正比，因此年轮的间距表示各时代留下的记录多少。扇形大小为各领域的条数。扇形内的位置由相连记录相互吸引的计算决定。连线来自相同地点、相同出处、诺贝尔和平奖和影响关系。圆环经过某一年时，该年的记录亮起，并向相连的更早记录发出信号。将指针移到节点上可预览内容，点击可固定并打开出处。`,
ko:(n,c,l)=>`${n}개 기록, ${c}개 분야, ${l}개의 연결. 중심이 오래되고 바깥이 최근. 원의 넓이가 기록 수에 비례하므로 연륜의 간격은 그 시대에 남은 기록의 많고 적음을 나타낸다. 부채꼴의 넓이는 분야별 건수. 부채꼴 안의 위치는 연결된 기록끼리 끌어당기는 계산으로 정해진다. 선은 같은 장소, 같은 출처, 노벨 평화상, 영향 관계에서 그었다. 고리가 시대를 지나면 그해의 기록이 빛나고 연결된 과거 기록으로 신호를 보낸다. 점에 올리면 미리보기가 나오고, 누르면 고정되어 출처를 열 수 있다.`,
es:(n,c,l)=>`${n} registros, ${c} campos, ${l} conexiones. Lo más antiguo en el centro, lo más reciente en el borde. El área es proporcional al número de registros, así que la separación de los anillos de años muestra cuántos registros dejó cada época. Cada sector tiene el tamaño de su campo. La posición dentro del sector surge de una simulación en la que los registros conectados se atraen. Las líneas unen el mismo lugar, la misma fuente, el Premio Nobel de la Paz e influencias documentadas. Cuando el anillo pasa por un año, sus registros se iluminan y envían una señal a los registros anteriores con los que se conectan. Pasa sobre un punto para ver una vista previa; púlsalo para fijarla con el enlace a la fuente.`,
fr:(n,c,l)=>`${n} entrées, ${c} domaines, ${l} liens. Le plus ancien au centre, le plus récent au bord. L'aire est proportionnelle au nombre d'entrées : l'écart entre les anneaux d'années montre combien chaque époque en a laissé. Chaque secteur est proportionnel à son domaine. La position dans un secteur vient d'une simulation où les entrées liées s'attirent. Les lignes relient un même lieu, une même source, le prix Nobel de la paix et les influences attestées. Quand l'anneau traverse une année, ses entrées s'allument et envoient un signal aux entrées plus anciennes auxquelles elles sont liées. Survolez un point pour un aperçu ; touchez-le pour le garder ouvert avec le lien vers la source.`,
pt:(n,c,l)=>`${n} registros, ${c} campos, ${l} conexões. O mais antigo no centro, o mais recente na borda. A área é proporcional ao número de registros, então o espaçamento dos anéis de anos mostra quantos registros cada época deixou. Cada setor tem o tamanho do seu campo. A posição dentro do setor vem de uma simulação em que registros ligados se atraem. As linhas ligam o mesmo lugar, a mesma fonte, o Prêmio Nobel da Paz e influências registradas. Quando o anel passa por um ano, seus registros acendem e enviam um sinal aos registros mais antigos a que se ligam. Passe sobre um ponto para ver a prévia; toque para fixá-la com o link da fonte.`,
ar:(n,c,l)=>`${n} سجلًا و${c} مجالًا و${l} صلة. الأقدم في المركز والأحدث عند الحافة. المساحة متناسبة مع عدد السجلات، لذا تُظهر المسافات بين حلقات السنين كم ترك كل عصر من السجلات. حجم كل قطاع بعدد سجلات مجاله. الموضع داخل القطاع ناتج عن محاكاة تتجاذب فيها السجلات المترابطة. تربط الخطوط المكان نفسه والمصدر نفسه وجائزة نوبل للسلام وعلاقات التأثير. حين تمر الحلقة بسنة تضيء سجلاتها وترسل إشارة إلى السجلات الأقدم المرتبطة بها. مرّر فوق نقطة لمعاينتها، واضغطها لتثبيت المعاينة مع رابط المصدر.`};
Object.keys(NETCAP).forEach(k=>{P[k].netCap=NETCAP[k]});

Object.assign(P.ja,{"navImg": "画像", "hImg": "画像", "mImg": "全{t}件のうち{n}件に、自由に使える画像がある。", "imgL": "画像", "imgFoot": "画像はWikimedia Commonsから。各画像に作者・ライセンス・原典ページを付けている。", "defImg": ["画像", "パブリックドメイン、CC0、CC BY、CC BY-SAの画像だけを載せる。作者・ライセンス・原典ページを必ず表示する。団体のロゴや紋章は載せない。"]});
Object.assign(P.en,{"navImg": "Images", "hImg": "Images", "mImg": "{n} of {t} records have an openly licensed image.", "imgL": "Image", "imgFoot": "Images from Wikimedia Commons. Each one carries its author, licence and source page.", "defImg": ["Images", "Only public domain, CC0, CC BY and CC BY-SA images. Author, licence and source page are always shown. No organisation logos or emblems."]});
Object.assign(P.zh,{"navImg": "图像", "hImg": "图像", "mImg": "{t}条记录中有{n}条附有可自由使用的图像。", "imgL": "图像", "imgFoot": "图像来自Wikimedia Commons，每张均注明作者、许可和原始页面。", "defImg": ["图像", "只收录公有领域、CC0、CC BY、CC BY-SA的图像，并始终注明作者、许可和原始页面。不收录机构标志或徽章。"]});
Object.assign(P.ko,{"navImg": "이미지", "hImg": "이미지", "mImg": "{t}건 중 {n}건에 자유 이용 가능한 이미지가 있다.", "imgL": "이미지", "imgFoot": "이미지는 Wikimedia Commons에서. 각 이미지에 작성자·라이선스·원본 페이지를 붙인다.", "defImg": ["이미지", "퍼블릭 도메인, CC0, CC BY, CC BY-SA 이미지만 싣는다. 작성자·라이선스·원본 페이지를 반드시 표시한다. 단체 로고나 문장은 싣지 않는다."]});
Object.assign(P.es,{"navImg": "Imágenes", "hImg": "Imágenes", "mImg": "{n} de {t} registros tienen una imagen con licencia libre.", "imgL": "Imagen", "imgFoot": "Imágenes de Wikimedia Commons. Cada una indica autor, licencia y página de origen.", "defImg": ["Imágenes", "Solo imágenes de dominio público, CC0, CC BY y CC BY-SA. Siempre se indican autor, licencia y página de origen. Sin logotipos ni emblemas de organizaciones."]});
Object.assign(P.fr,{"navImg": "Images", "hImg": "Images", "mImg": "{n} des {t} entrées ont une image sous licence libre.", "imgL": "Image", "imgFoot": "Images issues de Wikimedia Commons. Chacune indique son auteur, sa licence et sa page source.", "defImg": ["Images", "Uniquement des images du domaine public, CC0, CC BY et CC BY-SA. L'auteur, la licence et la page source sont toujours indiqués. Pas de logos ni d'emblèmes d'organisations."]});
Object.assign(P.pt,{"navImg": "Imagens", "hImg": "Imagens", "mImg": "{n} de {t} registros têm uma imagem de licença livre.", "imgL": "Imagem", "imgFoot": "Imagens do Wikimedia Commons. Cada uma indica autor, licença e página de origem.", "defImg": ["Imagens", "Apenas imagens em domínio público, CC0, CC BY e CC BY-SA. Autor, licença e página de origem sempre indicados. Sem logotipos ou emblemas de organizações."]});
Object.assign(P.ar,{"navImg": "صور", "hImg": "صور", "mImg": "{n} من {t} سجلًا لها صورة بترخيص حر.", "imgL": "الصورة", "imgFoot": "الصور من ويكيميديا كومنز. لكل صورة مؤلفها وترخيصها وصفحة مصدرها.", "defImg": ["الصور", "صور الملك العام وCC0 وCC BY وCC BY-SA فقط. يُذكر دائمًا المؤلف والترخيص وصفحة المصدر. لا شعارات أو رموز للمنظمات."]});
Object.assign(P.ja,{"hDay": "歴史上の今日", "dayNone": "この日の記録はまだない。", "dayNextRec": "次の記録", "dayPrev": "前の日", "dayNext": "次の日", "dayToday": "今日に戻る", "dayNote": "日付まで分かる記録だけを出す。年だけの記録は含まない（{n}件）。"});
Object.assign(P.en,{"hDay": "On this day", "dayNone": "No record for this day yet.", "dayNextRec": "Next", "dayPrev": "Previous day", "dayNext": "Next day", "dayToday": "Back to today", "dayNote": "Only records with a known day are shown. Year-only records are not included ({n} records)."});
Object.assign(P.zh,{"hDay": "历史上的今天", "dayNone": "这一天还没有记录。", "dayNextRec": "下一条", "dayPrev": "前一天", "dayNext": "后一天", "dayToday": "回到今天", "dayNote": "仅显示已知具体日期的记录，只有年份的记录不包括（{n}条）。"});
Object.assign(P.ko,{"hDay": "역사 속 오늘", "dayNone": "이날의 기록은 아직 없다.", "dayNextRec": "다음 기록", "dayPrev": "전날", "dayNext": "다음 날", "dayToday": "오늘로", "dayNote": "날짜까지 아는 기록만 보여 준다. 연도만 있는 기록은 포함하지 않는다({n}건)."});
Object.assign(P.es,{"hDay": "Un día como hoy", "dayNone": "Aún no hay registros de este día.", "dayNextRec": "Siguiente", "dayPrev": "Día anterior", "dayNext": "Día siguiente", "dayToday": "Volver a hoy", "dayNote": "Solo registros con día conocido; no se incluyen los que solo tienen año ({n})."});
Object.assign(P.fr,{"hDay": "Ce jour-là", "dayNone": "Aucune entrée pour ce jour pour l'instant.", "dayNextRec": "Suivant", "dayPrev": "Jour précédent", "dayNext": "Jour suivant", "dayToday": "Revenir à aujourd'hui", "dayNote": "Uniquement les entrées dont le jour est connu, pas celles datées à l'année ({n})."});
Object.assign(P.pt,{"hDay": "Neste dia", "dayNone": "Ainda não há registros deste dia.", "dayNextRec": "Próximo", "dayPrev": "Dia anterior", "dayNext": "Dia seguinte", "dayToday": "Voltar para hoje", "dayNote": "Apenas registros com dia conhecido; os que têm só o ano não entram ({n})."});
Object.assign(P.ar,{"hDay": "في مثل هذا اليوم", "dayNone": "لا يوجد سجل لهذا اليوم بعد.", "dayNextRec": "التالي", "dayPrev": "اليوم السابق", "dayNext": "اليوم التالي", "dayToday": "العودة إلى اليوم", "dayNote": "السجلات ذات اليوم المعروف فقط، دون التي لها سنة فقط ({n})."});
P.ja.viewRec="記録を見る";
P.en.viewRec="View record";
P.zh.viewRec="查看记录";
P.ko.viewRec="기록 보기";
P.es.viewRec="Ver registro";
P.fr.viewRec="Voir l'entrée";
P.pt.viewRec="Ver registro";
P.ar.viewRec="عرض السجل";
// chronology
const CHR={
ja:{navChr:"年表",hChr:"年表",mChr:n=>`${n}件を、年の順にすべて並べる。`,chrAll:"全期間",chrIn:"拡大",chrOut:"縮小",chrHint:"ドラッグで移動。ピンチ、Ctrl＋スクロール、ダブルクリックで拡大。記録は年の位置に下から積み上がるので、混み合う時代ほど高くなる。名前が重ならない幅まで拡大すると、名前が出る。下の帯は全期間の分布と、いま見ている範囲。",chrRange:(a,b,c)=>`${a} 〜 ${b}　${c}件`,chrN:c=>`${c}件`,chrMany:(c,m)=>`この範囲には${c}件ある。${m}件以下になるまで期間を絞ると、一覧が出る。`},
en:{navChr:"Chronology",hChr:"Chronology",mChr:n=>`All ${n} records, in order of year.`,chrAll:"All time",chrIn:"Zoom in",chrOut:"Zoom out",chrHint:"Drag to move. Pinch, Ctrl + scroll or double-click to zoom. Records pile up from the baseline at their year, so crowded eras stand taller. Names appear once there is room for them. The strip below shows every record and the span in view.",chrRange:(a,b,c)=>`${a} – ${b}  ${c} records`,chrN:c=>`${c} records`,chrMany:(c,m)=>`${c} records in this span. Narrow it to ${m} or fewer to see the list.`},
zh:{navChr:"年表",hChr:"年表",mChr:n=>`全部${n}条记录，按年份排列。`,chrAll:"全部时期",chrIn:"放大",chrOut:"缩小",chrHint:"拖动可移动。双指缩放、Ctrl＋滚动或双击可放大。放大到名称不重叠时会显示名称。下方条带显示全部记录的分布和当前范围。",chrRange:(a,b,c)=>`${a} – ${b}　${c}条`,chrN:c=>`${c}条`,chrMany:(c,m)=>`此范围内有${c}条。缩小到${m}条以下时显示列表。`},
ko:{navChr:"연표",hChr:"연표",mChr:n=>`${n}건 전체를 연도순으로.`,chrAll:"전체 기간",chrIn:"확대",chrOut:"축소",chrHint:"드래그로 이동. 핀치, Ctrl＋스크롤, 더블클릭으로 확대. 이름이 겹치지 않을 만큼 확대하면 이름이 나온다. 아래 띠는 전체 분포와 지금 보는 범위.",chrRange:(a,b,c)=>`${a} – ${b}　${c}건`,chrN:c=>`${c}건`,chrMany:(c,m)=>`이 범위에 ${c}건이 있다. ${m}건 이하로 좁히면 목록이 나온다.`},
es:{navChr:"Cronología",hChr:"Cronología",mChr:n=>`Los ${n} registros, por año.`,chrAll:"Todo",chrIn:"Acercar",chrOut:"Alejar",chrHint:"Arrastra para moverte. Pellizca, Ctrl + rueda o doble clic para acercar. Los nombres aparecen cuando caben. La franja inferior muestra todos los registros y el tramo visible.",chrRange:(a,b,c)=>`${a} – ${b}  ${c} registros`,chrN:c=>`${c} registros`,chrMany:(c,m)=>`${c} registros en este tramo. Redúcelo a ${m} o menos para ver la lista.`},
fr:{navChr:"Chronologie",hChr:"Chronologie",mChr:n=>`Les ${n} entrées, par année.`,chrAll:"Toute la période",chrIn:"Zoom avant",chrOut:"Zoom arrière",chrHint:"Faites glisser pour vous déplacer. Pincez, Ctrl + molette ou double-clic pour zoomer. Les noms apparaissent quand ils ont la place. La bande du bas montre toutes les entrées et la période affichée.",chrRange:(a,b,c)=>`${a} – ${b}  ${c} entrées`,chrN:c=>`${c} entrées`,chrMany:(c,m)=>`${c} entrées sur cette période. Réduisez-la à ${m} ou moins pour voir la liste.`},
pt:{navChr:"Cronologia",hChr:"Cronologia",mChr:n=>`Todos os ${n} registros, por ano.`,chrAll:"Tudo",chrIn:"Aproximar",chrOut:"Afastar",chrHint:"Arraste para mover. Pinça, Ctrl + rolagem ou clique duplo para aproximar. Os nomes aparecem quando cabem. A faixa abaixo mostra todos os registros e o trecho visível.",chrRange:(a,b,c)=>`${a} – ${b}  ${c} registros`,chrN:c=>`${c} registros`,chrMany:(c,m)=>`${c} registros neste trecho. Reduza para ${m} ou menos para ver a lista.`},
ar:{navChr:"التسلسل الزمني",hChr:"التسلسل الزمني",mChr:n=>`السجلات كلها (${n}) مرتبة حسب السنة.`,chrAll:"كل الفترات",chrIn:"تكبير",chrOut:"تصغير",chrHint:"اسحب للتنقل. قرّب بإصبعين أو Ctrl مع التمرير أو النقر المزدوج للتكبير. تظهر الأسماء حين يتسع لها المكان. يعرض الشريط السفلي كل السجلات والفترة المعروضة.",chrRange:(a,b,c)=>`${a} – ${b}  ${c} سجلًا`,chrN:c=>`${c} سجلًا`,chrMany:(c,m)=>`في هذه الفترة ${c} سجلًا. ضيّقها إلى ${m} أو أقل لتظهر القائمة.`},
};
Object.keys(CHR).forEach(k=>Object.assign(P[k],CHR[k]));
// counts band
const CNT={
ja:{cntH:"いま集まっているもの",cntRec:"件の記録",cntYrs:"年にわたる",cntImg:"枚の画像",cntImgN:"自由に使えるライセンスのものだけ",cntLnk:"本のつながり",cntLnkN:"同じ場所・同じ出典・ノーベル平和賞・影響関係"},
en:{cntH:"Collected so far",cntRec:"records",cntYrs:"years spanned",cntImg:"images",cntImgN:"Openly licensed only",cntLnk:"connections",cntLnkN:"Same place, same source, Nobel Peace Prize, stated influence"},
zh:{cntH:"目前收集到的",cntRec:"条记录",cntYrs:"年的跨度",cntImg:"张图像",cntImgN:"仅限可自由使用的许可",cntLnk:"条连接",cntLnkN:"相同地点、相同出处、诺贝尔和平奖、影响关系"},
ko:{cntH:"지금까지 모인 것",cntRec:"건의 기록",cntYrs:"년에 걸쳐",cntImg:"장의 이미지",cntImgN:"자유 이용 라이선스만",cntLnk:"개의 연결",cntLnkN:"같은 장소·같은 출처·노벨 평화상·영향 관계"},
es:{cntH:"Reunido hasta ahora",cntRec:"registros",cntYrs:"años de recorrido",cntImg:"imágenes",cntImgN:"Solo con licencia libre",cntLnk:"conexiones",cntLnkN:"Mismo lugar, misma fuente, Premio Nobel de la Paz, influencia documentada"},
fr:{cntH:"Rassemblé à ce jour",cntRec:"entrées",cntYrs:"ans couverts",cntImg:"images",cntImgN:"Sous licence libre uniquement",cntLnk:"liens",cntLnkN:"Même lieu, même source, prix Nobel de la paix, influence attestée"},
pt:{cntH:"Reunido até agora",cntRec:"registros",cntYrs:"anos abrangidos",cntImg:"imagens",cntImgN:"Somente com licença livre",cntLnk:"conexões",cntLnkN:"Mesmo lugar, mesma fonte, Prêmio Nobel da Paz, influência registrada"},
ar:{cntH:"ما جُمع حتى الآن",cntRec:"سجلًا",cntYrs:"سنة ممتدة",cntImg:"صورة",cntImgN:"بتراخيص حرة فقط",cntLnk:"صلة",cntLnkN:"المكان نفسه، المصدر نفسه، جائزة نوبل للسلام، علاقة تأثير"},
};
Object.keys(CNT).forEach(k=>Object.assign(P[k],CNT[k]));
// humanity's numbers (labels, notes). Figures and sources live in the page (HUM).
const HUMT={
ja:{cntH:"人類の取り組みを数える",cntFoot:"どれも外部の公開資料の数字で、取り組みが始まった年の順に並べている。数字は各出典に書かれた時点のもの。",hum:{
 pax:["件の和平合意","1990年〜2025年12月に結ばれたもの。"],
 pko:["人以上が国連の平和維持活動に参加","1948年以降、71のミッションで。"],
 nobel:["の個人と団体がノーベル平和賞を受賞","個人113、団体28（2025年まで）。"],
 mfp:["の都市が平和首長会議に加盟","2023年4月1日時点。"],
 crane:["羽の折り鶴が毎年、原爆の子の像に届く","年間約1千万羽、約10トン（2025年2月更新）。"],
 museum:["人が広島平和記念資料館を訪れた","1955年の開館から2026年2月6日まで（速報値）。"]}},
en:{cntH:"Counting humanity's efforts",cntFoot:"All figures come from outside public sources, listed by the year each effort began. Each is as of the date its source gives.",hum:{
 pax:["peace agreements","Signed from 1990 to December 2025."],
 pko:["people and more have served in UN peacekeeping","Since 1948, in 71 missions."],
 nobel:["people and organisations awarded the Nobel Peace Prize","113 individuals, 28 organisations (to 2025)."],
 mfp:["cities in Mayors for Peace","As of 1 April 2023."],
 crane:["paper cranes reach the Children's Peace Monument each year","About ten million, about 10 tonnes a year (updated Feb 2025)."],
 museum:["visits to the Hiroshima Peace Memorial Museum","From its opening in 1955 to 6 February 2026 (provisional)."]}},
zh:{cntH:"数一数人类的努力",cntFoot:"均为外部公开资料中的数字，并非本站的收录数。数字以各出处所载时间为准。",hum:{
 pax:["份和平协议","1990年至2025年12月签订。"],
 pko:["余人参加过联合国维和行动","1948年以来，共71项任务。"],
 nobel:["位个人和团体获得诺贝尔和平奖","个人113、团体28（截至2025年）。"],
 mfp:["座城市加入平和首长会议","截至2023年4月1日。"],
 crane:["只纸鹤每年送到原爆之子像","每年约一千万只，约10吨（2025年2月更新）。"],
 museum:["人次参观广岛和平纪念资料馆","自1955年开馆至2026年2月6日（速报值）。"]}},
ko:{cntH:"인류의 노력을 세다",cntFoot:"모두 외부 공개 자료의 숫자이며 이 사이트의 수록 건수가 아니다. 각 출처에 적힌 시점 기준.",hum:{
 pax:["건의 평화협정","1990년~2025년 12월에 체결된 것."],
 pko:["명 이상이 유엔 평화유지활동에 참여","1948년 이후 71개 임무에서."],
 nobel:["명·단체가 노벨 평화상을 받았다","개인 113, 단체 28 (2025년까지)."],
 mfp:["개 도시가 평화시장회의에 가맹","2023년 4월 1일 기준."],
 crane:["마리의 종이학이 해마다 원폭 어린이상에 닿는다","연간 약 1천만 마리, 약 10톤 (2025년 2월 갱신)."],
 museum:["명이 히로시마 평화기념자료관을 찾았다","1955년 개관부터 2026년 2월 6일까지 (잠정치)."]}},
es:{cntH:"Contar los esfuerzos de la humanidad",cntFoot:"Todas las cifras proceden de fuentes públicas externas, no de los registros de este sitio. Cada una corresponde a la fecha que indica su fuente.",hum:{
 pax:["acuerdos de paz","Firmados de 1990 a diciembre de 2025."],
 pko:["personas o más han servido en misiones de paz de la ONU","Desde 1948, en 71 misiones."],
 nobel:["personas y organizaciones con el Premio Nobel de la Paz","113 personas, 28 organizaciones (hasta 2025)."],
 mfp:["ciudades en Alcaldes por la Paz","A 1 de abril de 2023."],
 crane:["grullas de papel llegan cada año al Monumento a la Paz de los Niños","Unos diez millones, unas 10 toneladas al año (actualizado feb. 2025)."],
 museum:["visitas al Museo Conmemorativo de la Paz de Hiroshima","Desde su apertura en 1955 hasta el 6 de febrero de 2026 (provisional)."]}},
fr:{cntH:"Compter les efforts de l'humanité",cntFoot:"Toutes les données viennent de sources publiques extérieures, pas des entrées de ce site. Chacune vaut à la date indiquée par sa source.",hum:{
 pax:["accords de paix","Signés de 1990 à décembre 2025."],
 pko:["personnes et plus ont servi dans le maintien de la paix de l'ONU","Depuis 1948, dans 71 missions."],
 nobel:["personnes et organisations lauréates du prix Nobel de la paix","113 personnes, 28 organisations (jusqu'en 2025)."],
 mfp:["villes membres de Maires pour la paix","Au 1er avril 2023."],
 crane:["grues en papier arrivent chaque année au Monument de la paix des enfants","Environ dix millions, environ 10 tonnes par an (mis à jour en février 2025)."],
 museum:["visites au Musée du mémorial de la paix d'Hiroshima","De son ouverture en 1955 au 6 février 2026 (provisoire)."]}},
pt:{cntH:"Contar os esforços da humanidade",cntFoot:"Todos os números vêm de fontes públicas externas, não dos registros deste site. Cada um vale para a data indicada pela fonte.",hum:{
 pax:["acordos de paz","Assinados de 1990 a dezembro de 2025."],
 pko:["pessoas ou mais serviram em missões de paz da ONU","Desde 1948, em 71 missões."],
 nobel:["pessoas e organizações receberam o Prêmio Nobel da Paz","113 pessoas, 28 organizações (até 2025)."],
 mfp:["cidades no Prefeitos pela Paz","Em 1º de abril de 2023."],
 crane:["tsurus de papel chegam todo ano ao Monumento da Paz das Crianças","Cerca de dez milhões, cerca de 10 toneladas por ano (atualizado em fev. 2025)."],
 museum:["visitas ao Museu Memorial da Paz de Hiroshima","Da abertura em 1955 até 6 de fevereiro de 2026 (provisório)."]}},
ar:{cntH:"عدّ جهود البشرية",cntFoot:"كل الأرقام من مصادر عامة خارجية، وليست عدد سجلات هذا الموقع. كل رقم بتاريخ مصدره.",hum:{
 pax:["اتفاق سلام","وُقّعت بين 1990 وديسمبر 2025."],
 pko:["شخص وأكثر خدموا في عمليات حفظ السلام الأممية","منذ 1948 في 71 بعثة."],
 nobel:["من الأفراد والمنظمات نالوا جائزة نوبل للسلام","113 فردًا و28 منظمة (حتى 2025)."],
 mfp:["مدينة في منظمة رؤساء البلديات من أجل السلام","حتى 1 أبريل 2023."],
 crane:["طائر ورقي يصل كل عام إلى نصب سلام الأطفال","نحو عشرة ملايين، نحو 10 أطنان سنويًا (حُدّث فبراير 2025)."],
 museum:["زيارة لمتحف هيروشيما التذكاري للسلام","من افتتاحه عام 1955 حتى 6 فبراير 2026 (أولي)."]}},
};
Object.keys(HUMT).forEach(k=>Object.assign(P[k],HUMT[k]));
// more humanity figures
const HUM2={
ja:{pole:["本以上のピースポールが世界に立つ","1955年に日本で始まった運動。2018年の資料による。"],pc:["人近くがピースコープのボランティアとして活動","1961年から。"],unv:["人の国連ボランティアが1年間に活動","2024年。過去最多。"],rotary:["人以上がロータリー平和フェローとして学んだ","2002年から。"]},
en:{pole:["peace poles and more stand around the world","A movement begun in Japan in 1955. Figure from a 2018 source."],pc:["Peace Corps Volunteers (close to)","Since 1961."],unv:["UN Volunteers served in one year","2024, the highest number so far."],rotary:["Rotary Peace Fellows and more trained","Since 2002."]},
zh:{pole:["根以上的和平柱立在世界各地","1955年始于日本的运动。依据2018年的资料。"],pc:["人左右担任过和平队志愿者","自1961年起。"],unv:["名联合国志愿人员在一年中服务","2024年，历来最多。"],rotary:["人以上成为扶轮和平学者","自2002年起。"]},
ko:{pole:["개 이상의 피스폴이 세계에 서 있다","1955년 일본에서 시작된 운동. 2018년 자료 기준."],pc:["명 가까이 평화봉사단으로 활동","1961년부터."],unv:["명의 유엔봉사단이 1년간 활동","2024년, 역대 최다."],rotary:["명 이상이 로터리 평화 펠로로 배웠다","2002년부터."]},
es:{pole:["postes de la paz o más en el mundo","Movimiento iniciado en Japón en 1955. Cifra de una fuente de 2018."],pc:["voluntarios del Cuerpo de Paz (casi)","Desde 1961."],unv:["Voluntarios de la ONU en un año","2024, la cifra más alta hasta ahora."],rotary:["becarios de Rotary por la Paz o más","Desde 2002."]},
fr:{pole:["mâts de la paix et plus dans le monde","Mouvement né au Japon en 1955. Chiffre d'une source de 2018."],pc:["volontaires du Peace Corps (près de)","Depuis 1961."],unv:["Volontaires des Nations unies en un an","2024, le nombre le plus élevé à ce jour."],rotary:["boursiers Rotary pour la paix et plus","Depuis 2002."]},
pt:{pole:["postes da paz ou mais no mundo","Movimento iniciado no Japão em 1955. Número de uma fonte de 2018."],pc:["voluntários do Peace Corps (quase)","Desde 1961."],unv:["Voluntários da ONU em um ano","2024, o maior número até agora."],rotary:["bolsistas Rotary pela Paz ou mais","Desde 2002."]},
ar:{pole:["عمود سلام وأكثر حول العالم","حركة بدأت في اليابان عام 1955. الرقم من مصدر عام 2018."],pc:["متطوع في فيلق السلام (قرابة)","منذ 1961."],unv:["متطوع أممي في عام واحد","2024، أعلى عدد حتى الآن."],rotary:["زميل روتاري للسلام وأكثر","منذ 2002."]},
};
Object.keys(HUM2).forEach(k=>Object.assign(P[k].hum,HUM2[k]));
const CHRPER={ja:c=>`点1つ＝${c}件`,en:c=>`1 dot = ${c} records`,zh:c=>`每点＝${c}条`,ko:c=>`점 1개＝${c}건`,es:c=>`1 punto = ${c} registros`,fr:c=>`1 point = ${c} entrées`,pt:c=>`1 ponto = ${c} registros`,ar:c=>`نقطة واحدة = ${c} سجلًا`};
Object.keys(CHRPER).forEach(k=>{P[k].chrPer=CHRPER[k]});
const SAMPLE={ja:(t,s)=>`全${t}件から無作為に選んだ${s}件を表示している。`,en:(t,s)=>`Showing ${s} records chosen at random from all ${t}.`,zh:(t,s)=>`显示从全部${t}条中随机选出的${s}条。`,ko:(t,s)=>`전체 ${t}건에서 무작위로 고른 ${s}건을 보여 준다.`,es:(t,s)=>`Se muestran ${s} registros elegidos al azar entre ${t}.`,fr:(t,s)=>`${s} entrées tirées au hasard parmi ${t}.`,pt:(t,s)=>`Exibindo ${s} registros escolhidos ao acaso entre ${t}.`,ar:(t,s)=>`تُعرض ${s} سجلات مختارة عشوائيًا من ${t}.`};
Object.keys(SAMPLE).forEach(k=>{P[k].sampleNote=SAMPLE[k]});
const COL={
ja:{colH:"集めた痕跡",colU:"件",colNote:d=>`このサイトが集めた数。${d} 時点。収集は毎日続く。`},
en:{colH:"Artifacts collected",colU:"",colNote:d=>`Collected by this site, as of ${d}. Collection continues every day.`},
zh:{colH:"收集到的痕迹",colU:"条",colNote:d=>`本站收集的数量，截至${d}。每天持续收集。`},
ko:{colH:"모은 흔적",colU:"건",colNote:d=>`이 사이트가 모은 수. ${d} 기준. 수집은 매일 계속된다.`},
es:{colH:"Huellas reunidas",colU:"",colNote:d=>`Reunidos por este sitio, a ${d}. La recopilación continúa cada día.`},
fr:{colH:"Traces rassemblées",colU:"",colNote:d=>`Rassemblées par ce site, au ${d}. La collecte continue chaque jour.`},
pt:{colH:"Vestígios reunidos",colU:"",colNote:d=>`Reunidos por este site, em ${d}. A coleta continua todos os dias.`},
ar:{colH:"الآثار المجموعة",colU:"",colNote:d=>`ما جمعه هذا الموقع حتى ${d}. يستمر الجمع كل يوم.`},
};
Object.keys(COL).forEach(k=>Object.assign(P[k],COL[k]));
const TALLYT={
ja:{talH:"このサイトが数えた数字",talFoot:d=>`公開されているデータベースに、このサイトが毎日問い合わせて数えている。${d} 時点。`,tal:{
 oa:["件の論文などが、題名に peace や nonviolence を含む","OpenAlex。peace、peacebuilding、peacekeeping、peacemaking、nonviolence、pacifism などの語。"],
 cr:["件の文献が、題名に peace を含む","Crossref に登録された DOI の題名検索。"],
 mbl:["曲が、題名に love を含む","MusicBrainz に登録された作品の題名。"],
 mbp:["曲が、題名に peace を含む","MusicBrainz に登録された作品の題名。"],
 wdl:["件の作品や資料が、愛を主題にしている","Wikidata で主題（P921）が「愛」の項目。"],
 wdp:["件の作品や資料が、平和を主題にしている","Wikidata で主題（P921）が「平和」の項目。"],
 wel:["の言語で、「愛」の Wikipedia 記事が書かれている","Wikidata Q316 に結びつく言語版の数。"],
 wep:["の言語で、「平和」の Wikipedia 記事が書かれている","Wikidata Q454 に結びつく言語版の数。"],
 pvl:["回、「愛」の Wikipedia 記事が前日に読まれた","全言語版の合計。人による閲覧だけ。"],
 pvp:["回、「平和」の Wikipedia 記事が前日に読まれた","全言語版の合計。人による閲覧だけ。"]}},
en:{talH:"Counted by this site",talFoot:d=>`This site queries public databases every day and counts. As of ${d}.`,tal:{
 oa:["papers and other works with peace or nonviolence in the title","OpenAlex. Words such as peace, peacebuilding, peacekeeping, peacemaking, nonviolence, pacifism."],
 cr:["publications with peace in the title","Title search of DOIs registered with Crossref."],
 mbl:["songs with love in the title","Titles of works in MusicBrainz."],
 mbp:["songs with peace in the title","Titles of works in MusicBrainz."],
 wdl:["works and documents whose subject is love","Wikidata items with main subject (P921) love."],
 wdp:["works and documents whose subject is peace","Wikidata items with main subject (P921) peace."],
 wel:["languages have a Wikipedia article on love","Language editions linked to Wikidata Q316."],
 wep:["languages have a Wikipedia article on peace","Language editions linked to Wikidata Q454."],
 pvl:["reads of the Wikipedia articles on love yesterday","All language editions combined. Human readers only."],
 pvp:["reads of the Wikipedia articles on peace yesterday","All language editions combined. Human readers only."]}},
zh:{talH:"本站统计的数字",talFoot:d=>`本站每天查询公开数据库并计数。截至${d}。`,tal:{
 oa:["篇论文等标题含 peace 或 nonviolence","OpenAlex。peace、peacebuilding、peacekeeping、peacemaking、nonviolence、pacifism 等词。"],
 cr:["篇文献标题含 peace","在 Crossref 注册的 DOI 的标题检索。"],
 mbl:["首作品标题含 love","MusicBrainz 收录作品的标题。"],
 mbp:["首作品标题含 peace","MusicBrainz 收录作品的标题。"],
 wdl:["件作品和资料以爱为主题","Wikidata 中主题（P921）为“爱”的条目。"],
 wdp:["件作品和资料以和平为主题","Wikidata 中主题（P921）为“和平”的条目。"],
 wel:["种语言有“爱”的维基百科条目","与 Wikidata Q316 关联的语言版本数。"],
 wep:["种语言有“和平”的维基百科条目","与 Wikidata Q454 关联的语言版本数。"],
 pvl:["次，“爱”的维基百科条目在前一天被阅读","所有语言版本合计，仅限人工阅读。"],
 pvp:["次，“和平”的维基百科条目在前一天被阅读","所有语言版本合计，仅限人工阅读。"]}},
ko:{talH:"이 사이트가 센 숫자",talFoot:d=>`이 사이트가 공개 데이터베이스에 매일 조회해 센다. ${d} 기준.`,tal:{
 oa:["건의 논문 등이 제목에 peace나 nonviolence를 포함","OpenAlex. peace, peacebuilding, peacekeeping, peacemaking, nonviolence, pacifism 등의 낱말."],
 cr:["건의 문헌이 제목에 peace를 포함","Crossref에 등록된 DOI의 제목 검색."],
 mbl:["곡이 제목에 love를 포함","MusicBrainz에 등록된 작품의 제목."],
 mbp:["곡이 제목에 peace를 포함","MusicBrainz에 등록된 작품의 제목."],
 wdl:["건의 작품과 자료가 사랑을 주제로 한다","Wikidata에서 주제(P921)가 '사랑'인 항목."],
 wdp:["건의 작품과 자료가 평화를 주제로 한다","Wikidata에서 주제(P921)가 '평화'인 항목."],
 wel:["개 언어로 '사랑' 위키백과 문서가 있다","Wikidata Q316에 연결된 언어판 수."],
 wep:["개 언어로 '평화' 위키백과 문서가 있다","Wikidata Q454에 연결된 언어판 수."],
 pvl:["회, '사랑' 위키백과 문서가 전날 읽혔다","모든 언어판 합계. 사람의 열람만."],
 pvp:["회, '평화' 위키백과 문서가 전날 읽혔다","모든 언어판 합계. 사람의 열람만."]}},
es:{talH:"Contado por este sitio",talFoot:d=>`Este sitio consulta bases de datos públicas cada día y cuenta. A ${d}.`,tal:{
 oa:["artículos y otras obras con peace o nonviolence en el título","OpenAlex. Palabras como peace, peacebuilding, peacekeeping, peacemaking, nonviolence, pacifism."],
 cr:["publicaciones con peace en el título","Búsqueda por título de DOI registrados en Crossref."],
 mbl:["canciones con love en el título","Títulos de obras en MusicBrainz."],
 mbp:["canciones con peace en el título","Títulos de obras en MusicBrainz."],
 wdl:["obras y documentos cuyo tema es el amor","Elementos de Wikidata con tema principal (P921) amor."],
 wdp:["obras y documentos cuyo tema es la paz","Elementos de Wikidata con tema principal (P921) paz."],
 wel:["idiomas tienen un artículo de Wikipedia sobre el amor","Ediciones vinculadas a Wikidata Q316."],
 wep:["idiomas tienen un artículo de Wikipedia sobre la paz","Ediciones vinculadas a Wikidata Q454."],
 pvl:["lecturas ayer de los artículos de Wikipedia sobre el amor","Todas las ediciones. Solo lectores humanos."],
 pvp:["lecturas ayer de los artículos de Wikipedia sobre la paz","Todas las ediciones. Solo lectores humanos."]}},
fr:{talH:"Compté par ce site",talFoot:d=>`Ce site interroge chaque jour des bases de données publiques et compte. Au ${d}.`,tal:{
 oa:["articles et autres travaux avec peace ou nonviolence dans le titre","OpenAlex. Mots tels que peace, peacebuilding, peacekeeping, peacemaking, nonviolence, pacifism."],
 cr:["publications avec peace dans le titre","Recherche par titre des DOI enregistrés chez Crossref."],
 mbl:["chansons avec love dans le titre","Titres d'œuvres dans MusicBrainz."],
 mbp:["chansons avec peace dans le titre","Titres d'œuvres dans MusicBrainz."],
 wdl:["œuvres et documents dont le sujet est l'amour","Éléments Wikidata de sujet principal (P921) amour."],
 wdp:["œuvres et documents dont le sujet est la paix","Éléments Wikidata de sujet principal (P921) paix."],
 wel:["langues ont un article Wikipédia sur l'amour","Éditions liées à Wikidata Q316."],
 wep:["langues ont un article Wikipédia sur la paix","Éditions liées à Wikidata Q454."],
 pvl:["lectures hier des articles Wikipédia sur l'amour","Toutes éditions confondues. Lecteurs humains seulement."],
 pvp:["lectures hier des articles Wikipédia sur la paix","Toutes éditions confondues. Lecteurs humains seulement."]}},
pt:{talH:"Contado por este site",talFoot:d=>`Este site consulta bases de dados públicas todos os dias e conta. Em ${d}.`,tal:{
 oa:["artigos e outras obras com peace ou nonviolence no título","OpenAlex. Palavras como peace, peacebuilding, peacekeeping, peacemaking, nonviolence, pacifism."],
 cr:["publicações com peace no título","Busca por título de DOIs registrados no Crossref."],
 mbl:["canções com love no título","Títulos de obras no MusicBrainz."],
 mbp:["canções com peace no título","Títulos de obras no MusicBrainz."],
 wdl:["obras e documentos cujo tema é o amor","Itens do Wikidata com tema principal (P921) amor."],
 wdp:["obras e documentos cujo tema é a paz","Itens do Wikidata com tema principal (P921) paz."],
 wel:["idiomas têm um artigo da Wikipédia sobre o amor","Edições ligadas ao Wikidata Q316."],
 wep:["idiomas têm um artigo da Wikipédia sobre a paz","Edições ligadas ao Wikidata Q454."],
 pvl:["leituras ontem dos artigos da Wikipédia sobre o amor","Todas as edições. Apenas leitores humanos."],
 pvp:["leituras ontem dos artigos da Wikipédia sobre a paz","Todas as edições. Apenas leitores humanos."]}},
ar:{talH:"أعداد أحصاها هذا الموقع",talFoot:d=>`يستعلم هذا الموقع قواعد بيانات عامة كل يوم ويُحصي. حتى ${d}.`,tal:{
 oa:["بحثًا وعملًا في عنوانه peace أو nonviolence","OpenAlex. كلمات مثل peace وpeacebuilding وpeacekeeping وpeacemaking وnonviolence وpacifism."],
 cr:["منشورًا في عنوانه peace","بحث في عناوين معرّفات DOI المسجلة في Crossref."],
 mbl:["أغنية في عنوانها love","عناوين الأعمال في MusicBrainz."],
 mbp:["أغنية في عنوانها peace","عناوين الأعمال في MusicBrainz."],
 wdl:["عملًا ووثيقة موضوعها الحب","عناصر ويكي بيانات موضوعها الرئيسي (P921) الحب."],
 wdp:["عملًا ووثيقة موضوعها السلام","عناصر ويكي بيانات موضوعها الرئيسي (P921) السلام."],
 wel:["لغة فيها مقالة ويكيبيديا عن الحب","طبعات مرتبطة بـ Wikidata Q316."],
 wep:["لغة فيها مقالة ويكيبيديا عن السلام","طبعات مرتبطة بـ Wikidata Q454."],
 pvl:["قراءة أمس لمقالات ويكيبيديا عن الحب","مجموع كل الطبعات. القراء البشر فقط."],
 pvp:["قراءة أمس لمقالات ويكيبيديا عن السلام","مجموع كل الطبعات. القراء البشر فقط."]}},
};
Object.keys(TALLYT).forEach(k=>Object.assign(P[k],TALLYT[k]));
const OGL={ja:"リンクプレビュー",en:"Link preview",zh:"链接预览",ko:"링크 미리보기",es:"Vista previa del enlace",fr:"Aperçu du lien",pt:"Pré-visualização do link",ar:"معاينة الرابط"};
Object.keys(OGL).forEach(k=>P[k].ogL=OGL[k]);
const NETS={ja:(p,s)=>`年と分野がわかる${p}件から、無作為に${s}件を表示している。分野の横の数字は全件での件数。`,
en:(p,s)=>`Showing ${s} records chosen at random from the ${p} with a known year and field. The number beside each field counts all records.`,
zh:(p,s)=>`从已知年份和领域的${p}条中随机显示${s}条。领域旁的数字为全部记录中的条数。`,
ko:(p,s)=>`연도와 분야를 아는 ${p}건 중 무작위로 ${s}건을 표시한다. 분야 옆 숫자는 전체 건수.`,
es:(p,s)=>`Se muestran ${s} registros elegidos al azar entre los ${p} con año y campo conocidos. El número junto a cada campo cuenta todos los registros.`,
fr:(p,s)=>`${s} fiches tirées au hasard parmi les ${p} dont l'année et le domaine sont connus. Le nombre à côté de chaque domaine compte toutes les fiches.`,
pt:(p,s)=>`Mostrando ${s} registros escolhidos ao acaso entre os ${p} com ano e campo conhecidos. O número ao lado de cada campo conta todos os registros.`,
ar:(p,s)=>`نعرض ${s} سجلًا اختيرت عشوائيًا من ${p} سجلًا معروفة السنة والمجال. الرقم بجانب كل مجال يعدّ كل السجلات.`};
Object.keys(NETS).forEach(k=>P[k].netSample=NETS[k]);
const NETCAP2={
ja:(n,c,l,r)=>`${n}件の記録と${c}の分野、${l}本のつながり。記録は年の順に現れ、つながる古い記録から線を伸ばす。中心が古く、外側が新しい。円の面積は記録の数に比例するので、年の輪の間隔は、その時代に残っている記録の多さを表す。円周上の位置は決めていない。つながった記録は引き合い、近い記録は押し合い、同じ分野は寄り集まる計算を毎フレーム解き直していて、記録が加わるたびに全体の形が変わる。線の上の粒は、古い記録から新しい記録へ流れる。${r?"線は Wikidata に記された関係（影響、参加、受賞、作者、作品、所属、同じ場所など）。":"線は同じ場所、同じ出典、ノーベル平和賞、影響関係から引いている。"}点に触れると内容のプレビューが出る。押すと固定され、出典を開ける。`,
en:(n,c,l,r)=>`${n} records, ${c} fields, ${l} connections. Records appear in order of year, each growing a line from the older record it connects to. Oldest at the centre, newest at the edge. Area is proportional to the number of records, so the spacing of the year rings shows how many records each era left. Position around the circle is not assigned: linked records pull together, nearby records push apart and each field gathers, solved again every frame, so the whole shape changes as each record arrives. Grains on the lines flow from the older record to the newer one. ${r?"Lines are relations recorded in Wikidata (influence, participation, award, creator, work, part of, same place and so on).":"Lines join the same place, the same source, the Nobel Peace Prize and stated influences."} Hover a point for a preview; select it to keep the preview open with its source link.`,
zh:(n,c,l,r)=>`${n}条记录、${c}个领域、${l}条连接。记录按年份依次出现，从相连的更早记录伸出线。中心最早，外缘最新。圆的面积与记录数成正比，因此年轮的间距表示各时代留下的记录多少。圆周上的位置并非指定：相连的记录相互吸引，相近的记录相互排斥，同一领域聚拢，每一帧重新计算，因此每增加一条记录，整体形状都会改变。线上的粒子从较早的记录流向较新的记录。${r?"连线是 Wikidata 记载的关系（影响、参与、获奖、作者、作品、所属、相同地点等）。":"连线来自相同地点、相同出处、诺贝尔和平奖和影响关系。"}将指针移到节点上可预览内容，点击可固定并打开出处。`,
ko:(n,c,l,r)=>`${n}개 기록, ${c}개 분야, ${l}개의 연결. 기록은 연도 순으로 나타나며, 연결된 과거 기록에서 선을 뻗는다. 중심이 오래되고 바깥이 최근. 원의 넓이가 기록 수에 비례하므로 연륜의 간격은 그 시대에 남은 기록의 많고 적음을 나타낸다. 원둘레 위의 위치는 정하지 않았다. 연결된 기록은 끌어당기고, 가까운 기록은 밀어내며, 같은 분야는 모이는 계산을 매 프레임 다시 풀기 때문에 기록이 더해질 때마다 전체 모양이 바뀐다. 선 위의 알갱이는 오래된 기록에서 새 기록으로 흐른다. ${r?"선은 Wikidata에 기록된 관계(영향, 참가, 수상, 작자, 작품, 소속, 같은 장소 등).":"선은 같은 장소, 같은 출처, 노벨 평화상, 영향 관계에서 그었다."} 점에 올리면 미리보기가 나오고, 누르면 고정되어 출처를 열 수 있다.`,
es:(n,c,l,r)=>`${n} registros, ${c} campos, ${l} conexiones. Los registros aparecen por orden de año y cada uno traza una línea desde el registro anterior al que se conecta. Lo más antiguo en el centro, lo más reciente en el borde. El área es proporcional al número de registros, así que la separación de los anillos muestra cuántos registros dejó cada época. La posición alrededor del círculo no está asignada: los registros conectados se atraen, los cercanos se repelen y cada campo se agrupa; se recalcula en cada fotograma, así que la forma cambia con cada registro nuevo. Los granos fluyen por las líneas del registro más antiguo al más reciente. ${r?"Las líneas son relaciones registradas en Wikidata (influencia, participación, premio, autor, obra, parte de, mismo lugar, etc.).":"Las líneas unen el mismo lugar, la misma fuente, el Premio Nobel de la Paz e influencias documentadas."} Pasa sobre un punto para ver una vista previa; púlsalo para fijarla con el enlace a la fuente.`,
fr:(n,c,l,r)=>`${n} entrées, ${c} domaines, ${l} liens. Les entrées apparaissent par ordre d'année, chacune tirant une ligne depuis l'entrée plus ancienne à laquelle elle est liée. Le plus ancien au centre, le plus récent au bord. L'aire est proportionnelle au nombre d'entrées : l'écart entre les anneaux montre combien chaque époque en a laissé. La position autour du cercle n'est pas fixée : les entrées liées s'attirent, les voisines se repoussent et chaque domaine se regroupe ; le calcul est refait à chaque image, la forme change donc à chaque nouvelle entrée. Des grains circulent sur les lignes de l'entrée ancienne vers la plus récente. ${r?"Les lignes sont des relations inscrites dans Wikidata (influence, participation, prix, auteur, œuvre, partie de, même lieu, etc.).":"Les lignes relient un même lieu, une même source, le prix Nobel de la paix et les influences attestées."} Survolez un point pour un aperçu ; touchez-le pour le garder ouvert avec le lien vers la source.`,
pt:(n,c,l,r)=>`${n} registros, ${c} campos, ${l} conexões. Os registros aparecem por ordem de ano, cada um puxando uma linha do registro mais antigo a que se liga. O mais antigo no centro, o mais recente na borda. A área é proporcional ao número de registros, então o espaçamento dos anéis mostra quantos registros cada época deixou. A posição ao redor do círculo não é atribuída: registros ligados se atraem, vizinhos se repelem e cada campo se agrupa; o cálculo é refeito a cada quadro, então a forma muda a cada novo registro. Grãos correm pelas linhas do registro mais antigo ao mais novo. ${r?"As linhas são relações registradas no Wikidata (influência, participação, prêmio, autor, obra, parte de, mesmo lugar etc.).":"As linhas ligam o mesmo lugar, a mesma fonte, o Prêmio Nobel da Paz e influências registradas."} Passe sobre um ponto para ver a prévia; toque para fixá-la com o link da fonte.`,
ar:(n,c,l,r)=>`${n} سجلًا و${c} مجالًا و${l} صلة. تظهر السجلات بترتيب السنين، ويمدّ كل منها خطًا من السجل الأقدم المرتبط به. الأقدم في المركز والأحدث عند الحافة. المساحة متناسبة مع عدد السجلات، لذا تُظهر المسافات بين حلقات السنين كم ترك كل عصر. الموضع حول الدائرة غير محدد: السجلات المترابطة تتجاذب والمتجاورة تتنافر وكل مجال يتجمع، ويُعاد الحساب في كل إطار، فيتغير الشكل كله مع كل سجل جديد. تجري حبيبات على الخطوط من السجل الأقدم إلى الأحدث. ${r?"الخطوط علاقات مسجلة في ويكي بيانات (تأثير، مشاركة، جائزة، مؤلف، عمل، جزء من، المكان نفسه وغيرها).":"تربط الخطوط المكان نفسه والمصدر نفسه وجائزة نوبل للسلام وعلاقات التأثير."} مرّر فوق نقطة لمعاينتها، واضغطها لتثبيت المعاينة مع رابط المصدر.`};
Object.keys(NETCAP2).forEach(k=>{P[k].netCap=NETCAP2[k]});
const NETSL={ja:(p,k,s)=>`年と分野がわかる${p}件のうち、ほかの記録との関係がある${k}件を優先し、無作為に${s}件を表示している。分野の横の数字は全件での件数。`,
en:(p,k,s)=>`Showing ${s} records drawn at random from the ${p} with a known year and field, taking first the ${k} that have a relation to another record. The number beside each field counts all records.`,
zh:(p,k,s)=>`在已知年份和领域的${p}条中，优先选取与其他记录有关系的${k}条，随机显示${s}条。领域旁的数字为全部记录中的条数。`,
ko:(p,k,s)=>`연도와 분야를 아는 ${p}건 중 다른 기록과 관계가 있는 ${k}건을 우선해 무작위로 ${s}건을 표시한다. 분야 옆 숫자는 전체 건수.`,
es:(p,k,s)=>`Se muestran ${s} registros elegidos al azar entre los ${p} con año y campo conocidos, tomando primero los ${k} que tienen relación con otro registro. El número junto a cada campo cuenta todos los registros.`,
fr:(p,k,s)=>`${s} fiches tirées au hasard parmi les ${p} dont l'année et le domaine sont connus, en prenant d'abord les ${k} liées à une autre fiche. Le nombre à côté de chaque domaine compte toutes les fiches.`,
pt:(p,k,s)=>`Mostrando ${s} registros escolhidos ao acaso entre os ${p} com ano e campo conhecidos, tomando primeiro os ${k} que têm relação com outro registro. O número ao lado de cada campo conta todos os registros.`,
ar:(p,k,s)=>`نعرض ${s} سجلًا اختيرت عشوائيًا من ${p} سجلًا معروفة السنة والمجال، مع تقديم ${k} سجلًا لها علاقة بسجل آخر. الرقم بجانب كل مجال يعدّ كل السجلات.`};
Object.keys(NETSL).forEach(k=>P[k].netSampleL=NETSL[k]);
const WANDER={
ja:{navExplore:"一覧",hExp:"たどる",mExp:"無作為に選んだ1件から始めて、つながり、同じ時代、同じ分野の前後へ渡り歩く。",wDrill:"分野と時代から並べる",search:"言葉で絞る",searchPh:"名前・要約に含まれる言葉",prompt:"分野を選ぶか言葉を入れると、一覧を表示する。",wTrail:"たどった道",wRandom:"無作為に別の1件へ",wLinks:"つながっている痕跡",wNoLinks:"まだつながりが見つかっていない。",wEra:"同じ時代",wField:c=>`${c}の前後`},
en:{navExplore:"All",hExp:"Wander",mExp:"Start from one record chosen at random and move along its connections, its time and its field.",wDrill:"List by field and period",search:"Narrow by words",searchPh:"Words in names and summaries",prompt:"Choose a field or enter words to show a list.",wTrail:"Path so far",wRandom:"Another record at random",wLinks:"Connected artifacts",wNoLinks:"No connections found yet.",wEra:"Same time",wField:c=>`Before and after in ${c}`},
zh:{navExplore:"全部",hExp:"漫游",mExp:"从随机选出的一条记录开始，沿着它的连接、同一时代和同一领域的前后走下去。",wDrill:"按领域和时代列出",search:"按词语筛选",searchPh:"名称和摘要中的词语",prompt:"选择领域或输入词语即可显示列表。",wTrail:"走过的路",wRandom:"随机换一条",wLinks:"相连的痕迹",wNoLinks:"尚未找到连接。",wEra:"同一时代",wField:c=>`${c}的前后`},
ko:{navExplore:"전체",hExp:"따라가기",mExp:"무작위로 고른 한 건에서 시작해 연결, 같은 시대, 같은 분야의 앞뒤로 건너간다.",wDrill:"분야와 시대로 나열",search:"낱말로 좁히기",searchPh:"이름·요약에 든 낱말",prompt:"분야를 고르거나 낱말을 넣으면 목록을 보여 준다.",wTrail:"따라온 길",wRandom:"무작위로 다른 한 건",wLinks:"연결된 흔적",wNoLinks:"아직 연결이 발견되지 않았다.",wEra:"같은 시대",wField:c=>`${c}의 앞뒤`},
es:{navExplore:"Todo",hExp:"Recorrer",mExp:"Empieza por un registro elegido al azar y pasa a sus conexiones, a su época y a su campo.",wDrill:"Listar por campo y periodo",search:"Filtrar por palabras",searchPh:"Palabras en nombres y resúmenes",prompt:"Elige un campo o escribe palabras para ver una lista.",wTrail:"Camino recorrido",wRandom:"Otro registro al azar",wLinks:"Huellas conectadas",wNoLinks:"Aún no se han encontrado conexiones.",wEra:"La misma época",wField:c=>`Antes y después en ${c}`},
fr:{navExplore:"Tout",hExp:"Parcourir",mExp:"Partir d'une fiche tirée au hasard et passer à ses liens, à son époque et à son domaine.",wDrill:"Lister par domaine et période",search:"Filtrer par mots",searchPh:"Mots des noms et résumés",prompt:"Choisissez un domaine ou saisissez des mots pour afficher une liste.",wTrail:"Chemin parcouru",wRandom:"Une autre fiche au hasard",wLinks:"Traces liées",wNoLinks:"Aucun lien trouvé pour l'instant.",wEra:"Même époque",wField:c=>`Avant et après dans ${c}`},
pt:{navExplore:"Tudo",hExp:"Percorrer",mExp:"Comece por um registro escolhido ao acaso e passe às suas conexões, à sua época e ao seu campo.",wDrill:"Listar por campo e período",search:"Filtrar por palavras",searchPh:"Palavras em nomes e resumos",prompt:"Escolha um campo ou digite palavras para ver uma lista.",wTrail:"Caminho percorrido",wRandom:"Outro registro ao acaso",wLinks:"Vestígios ligados",wNoLinks:"Ainda não há conexões encontradas.",wEra:"Mesma época",wField:c=>`Antes e depois em ${c}`},
ar:{navExplore:"الكل",hExp:"تتبّع",mExp:"ابدأ من سجل اختير عشوائيًا وانتقل إلى صلاته وعصره ومجاله.",wDrill:"عرض حسب المجال والفترة",search:"التصفية بالكلمات",searchPh:"كلمات في الأسماء والملخصات",prompt:"اختر مجالًا أو اكتب كلمات لعرض القائمة.",wTrail:"الطريق حتى الآن",wRandom:"سجل آخر عشوائيًا",wLinks:"آثار مرتبطة",wNoLinks:"لم تُعثر على صلات بعد.",wEra:"العصر نفسه",wField:c=>`قبل وبعد في ${c}`}};
Object.keys(WANDER).forEach(k=>Object.assign(P[k],WANDER[k]));
const WFROM={ja:"ここからたどる",en:"Wander from here",zh:"从这里漫游",ko:"여기서부터 따라가기",es:"Recorrer desde aquí",fr:"Parcourir à partir d'ici",pt:"Percorrer a partir daqui",ar:"تتبّع من هنا"};
Object.keys(WFROM).forEach(k=>P[k].wFrom=WFROM[k]);
const MASSN={ja:(n,a,b,u)=>`1つの点が1件の記録。全${n}件を古い順に並べている（${a}〜${b}）。${u?`年がわからない${u}件は最後に薄く置いた。`:""}`,
en:(n,a,b,u)=>`One dot is one record. All ${n}, oldest first (${a} to ${b}).${u?` The ${u} with no known year are placed last, in grey.`:""}`,
zh:(n,a,b,u)=>`一个点就是一条记录。全部${n}条按从早到晚排列（${a}–${b}）。${u?`年份不明的${u}条以浅色放在最后。`:""}`,
ko:(n,a,b,u)=>`점 하나가 기록 한 건. 전체 ${n}건을 오래된 순으로 놓았다(${a}~${b}). ${u?`연도를 모르는 ${u}건은 마지막에 옅게 두었다.`:""}`,
es:(n,a,b,u)=>`Cada punto es un registro. Los ${n}, del más antiguo al más reciente (${a}–${b}).${u?` Los ${u} sin año conocido van al final, en gris.`:""}`,
fr:(n,a,b,u)=>`Un point, une fiche. Les ${n}, de la plus ancienne à la plus récente (${a}–${b}).${u?` Les ${u} sans année connue sont placées à la fin, en gris.`:""}`,
pt:(n,a,b,u)=>`Cada ponto é um registro. Todos os ${n}, do mais antigo ao mais recente (${a}–${b}).${u?` Os ${u} sem ano conhecido ficam no fim, em cinza.`:""}`,
ar:(n,a,b,u)=>`كل نقطة سجل واحد. جميع السجلات ${n} من الأقدم إلى الأحدث (${a}–${b}).${u?` السجلات ${u} مجهولة السنة في النهاية بلون باهت.`:""}`};
Object.keys(MASSN).forEach(k=>P[k].massNote=MASSN[k]);
const DUSTN={ja:n=>`背景の細かな点は、年がわかる全${n}件の記録。1点が1件で、年の輪の位置と、その分野の塊のまわりに置いている。`,
en:n=>`The fine grains behind are all ${n} records with a known year, one grain each, placed at their year's ring around their field's cluster.`,
zh:n=>`背景中的细点是已知年份的全部${n}条记录，一点一条，位于其年份的圆环上、所属领域的聚集周围。`,
ko:n=>`배경의 작은 점은 연도를 아는 전체 ${n}건의 기록. 한 점이 한 건이며, 해당 연도의 고리 위, 그 분야 덩어리 주변에 두었다.`,
es:n=>`Los granos finos del fondo son los ${n} registros con año conocido, uno por registro, en el anillo de su año y alrededor del grupo de su campo.`,
fr:n=>`Les grains fins à l'arrière-plan sont les ${n} fiches dont l'année est connue, un grain chacune, sur l'anneau de leur année autour du groupe de leur domaine.`,
pt:n=>`Os grãos finos ao fundo são os ${n} registros com ano conhecido, um grão cada, no anel do seu ano em torno do grupo do seu campo.`,
ar:n=>`الحبيبات الدقيقة في الخلفية هي جميع السجلات ${n} المعروفة السنة، حبيبة لكل سجل، على حلقة سنتها حول تجمّع مجالها.`};
Object.keys(DUSTN).forEach(k=>P[k].dustNote=DUSTN[k]);
const CHNS={ja:k=>`名前は、表示用に選んだ${k}件だけ。`,en:k=>`Names shown for the ${k} sampled records only.`,zh:k=>`仅显示抽取的${k}条的名称。`,ko:k=>`이름은 표시용으로 고른 ${k}건만.`,es:k=>`Nombres solo de los ${k} registros de la muestra.`,fr:k=>`Noms affichés pour les ${k} fiches de l'échantillon seulement.`,pt:k=>`Nomes apenas dos ${k} registros da amostra.`,ar:k=>`الأسماء لـ ${k} سجلًا من العينة فقط.`};
Object.keys(CHNS).forEach(k=>P[k].chrNamesSample=CHNS[k]);
const CHLS={ja:k=>`点は全件。名前と一覧は、表示用に選んだ${k}件から出す。`,en:k=>`The dots are every record; names and the list come from the ${k} sampled records.`,zh:k=>`点为全部记录；名称和列表来自抽取的${k}条。`,ko:k=>`점은 전체 기록. 이름과 목록은 표시용으로 고른 ${k}건에서 나온다.`,es:k=>`Los puntos son todos los registros; los nombres y la lista salen de los ${k} de la muestra.`,fr:k=>`Les points sont toutes les fiches ; noms et liste viennent des ${k} fiches de l'échantillon.`,pt:k=>`Os pontos são todos os registros; nomes e lista vêm dos ${k} da amostra.`,ar:k=>`النقاط هي كل السجلات؛ الأسماء والقائمة من ${k} سجلًا في العينة.`};
Object.keys(CHLS).forEach(k=>P[k].chrListSample=CHLS[k]);
const FEATT={
ja:{ftH:"ひとりの人が重ねた数",ftFoot:"どれも外部の資料の数字で、その人が始めた年の順に並べている。伝承や推定による数字には、そのことを数字の前に書く。",ftTag:{legend:"伝承",estimate:"推定"},ft:{
 kukai:["か所余りに、空海（弘法大師）が湧かせたと伝わる水がある","弘法水。日本全国で確かめられた数。河野忠『弘法水の事典』（2021年）による。"],
 salt:["kmを、ガンディーは塩の行進で歩いた","1930年3月12日から4月6日までの24日間。この運動で6万人以上が投獄された。"],
 teresa:["の家を、マザー・テレサが始めた神の愛の宣教者会が営む","2023年時点、139か国。1950年にコルカタで創立。"],
 pilgrim:["km以上を、ピース・ピルグリムは平和のために歩いた","1964年に数えるのをやめた時点で2万5千マイル以上。1953年から28年間、歩き続けた。"]}},
en:{ftH:"What one person added up",ftFoot:"All figures come from outside sources, listed by the year each person began. Figures that rest on legend or estimate say so in front.",ftTag:{legend:"Legend",estimate:"Estimate"},ft:{
 kukai:["springs in Japan are said to have been brought forth by Kūkai","Kōbō-sui sites confirmed across Japan, per Kōno Tadashi's Kōbō-sui dictionary (2021)."],
 salt:["km walked by Gandhi on the Salt March","24 days, 12 March to 6 April 1930. Over 60,000 people were jailed in the campaign."],
 teresa:["homes run by the Missionaries of Charity, founded by Mother Teresa","As of 2023, in 139 countries. Founded in Kolkata in 1950."],
 pilgrim:["km and more walked for peace by Peace Pilgrim","Over 25,000 miles when she stopped counting in 1964. She walked for 28 years from 1953."]}},
zh:{ftH:"一个人累积的数字",ftFoot:"均为外部资料中的数字，按此人开始的年份排列。来自传说或估计的数字，在数字前注明。",ftTag:{legend:"传说",estimate:"估计"},ft:{
 kukai:["多处泉水相传为空海（弘法大师）所引出","日本全国确认的弘法水地点，据河野忠《弘法水事典》（2021年）。"],
 salt:["公里，甘地在食盐进军中步行的距离","1930年3月12日至4月6日，共24天。运动中有6万多人入狱。"],
 teresa:["处会所，由特蕾莎修女创立的仁爱传教修女会运营","截至2023年，分布于139个国家。1950年创立于加尔各答。"],
 pilgrim:["公里，“和平朝圣者”为和平步行的距离","自1953年起。1964年停止计数时已超过2.5万英里，前后共走了28年。"]}},
ko:{ftH:"한 사람이 쌓은 숫자",ftFoot:"모두 외부 자료의 숫자이며, 그 사람이 시작한 해의 순으로 놓았다. 전승이나 추정에 의한 숫자는 숫자 앞에 그렇게 적는다.",ftTag:{legend:"전승",estimate:"추정"},ft:{
 kukai:["곳 남짓에 구카이(고보 대사)가 솟게 했다고 전하는 물이 있다","일본 전국에서 확인된 고보스이. 고노 다다시 『고보스이 사전』(2021) 기준."],
 salt:["km를 간디가 소금 행진에서 걸었다","1930년 3월 12일부터 4월 6일까지 24일. 이 운동으로 6만 명 이상이 투옥되었다."],
 teresa:["곳의 집을 마더 테레사가 세운 사랑의 선교회가 운영한다","2023년 기준 139개국. 1950년 콜카타에서 창립."],
 pilgrim:["km를 피스 필그림이 평화를 위해 걸었다","1953년부터. 1964년 세기를 멈췄을 때 2만 5천 마일 이상. 모두 28년을 걸었다."]}},
es:{ftH:"Lo que sumó una sola persona",ftFoot:"Todas las cifras vienen de fuentes externas, por el año en que cada persona empezó. Las que se basan en la tradición o en estimaciones lo indican delante.",ftTag:{legend:"Tradición",estimate:"Estimación"},ft:{
 kukai:["manantiales de Japón que, según la tradición, hizo brotar Kūkai","Lugares de Kōbō-sui confirmados en todo Japón, según el diccionario de Kōno Tadashi (2021)."],
 salt:["km caminó Gandhi en la Marcha de la Sal","24 días, del 12 de marzo al 6 de abril de 1930. Más de 60.000 personas fueron encarceladas."],
 teresa:["casas de las Misioneras de la Caridad, fundadas por la Madre Teresa","En 2023, en 139 países. Fundadas en Calcuta en 1950."],
 pilgrim:["km caminó Peace Pilgrim por la paz","Desde 1953. Más de 25.000 millas cuando dejó de contar en 1964; caminó 28 años en total."]}},
fr:{ftH:"Ce qu'une seule personne a cumulé",ftFoot:"Chiffres tirés de sources extérieures, dans l'ordre de l'année où chaque personne a commencé. Ceux qui reposent sur une tradition ou une estimation l'indiquent devant.",ftTag:{legend:"Tradition",estimate:"Estimation"},ft:{
 kukai:["sources du Japon que Kūkai aurait fait jaillir, selon la tradition","Sites de Kōbō-sui recensés dans tout le Japon, d'après le dictionnaire de Kōno Tadashi (2021)."],
 salt:["km parcourus par Gandhi lors de la marche du sel","24 jours, du 12 mars au 6 avril 1930. Plus de 60 000 personnes ont été emprisonnées."],
 teresa:["maisons tenues par les Missionnaires de la Charité, fondées par Mère Teresa","En 2023, dans 139 pays. Fondées à Calcutta en 1950."],
 pilgrim:["km parcourus pour la paix par Peace Pilgrim","Depuis 1953. Plus de 25 000 milles quand elle a cessé de compter en 1964 ; 28 ans de marche en tout."]}},
pt:{ftH:"O que uma só pessoa somou",ftFoot:"Todos os números vêm de fontes externas, pelo ano em que cada pessoa começou. Os que se baseiam em tradição ou estimativa dizem isso antes.",ftTag:{legend:"Tradição",estimate:"Estimativa"},ft:{
 kukai:["nascentes no Japão que, segundo a tradição, Kūkai fez brotar","Locais de Kōbō-sui confirmados em todo o Japão, segundo o dicionário de Kōno Tadashi (2021)."],
 salt:["km caminhados por Gandhi na Marcha do Sal","24 dias, de 12 de março a 6 de abril de 1930. Mais de 60 mil pessoas foram presas."],
 teresa:["casas das Missionárias da Caridade, fundadas por Madre Teresa","Em 2023, em 139 países. Fundadas em Calcutá em 1950."],
 pilgrim:["km caminhados pela paz por Peace Pilgrim","Desde 1953. Mais de 25 mil milhas quando parou de contar em 1964; caminhou 28 anos ao todo."]}},
ar:{ftH:"ما جمعه شخص واحد",ftFoot:"كل الأرقام من مصادر خارجية، مرتبة بالسنة التي بدأ فيها كل شخص. ما يقوم على رواية متوارثة أو تقدير يُذكر ذلك قبله.",ftTag:{legend:"رواية",estimate:"تقدير"},ft:{
 kukai:["ينبوعًا في اليابان يُروى أن كوكاي أخرجها","مواقع كوبو-سوي المؤكدة في أنحاء اليابان، بحسب معجم كونو تاداشي (2021)."],
 salt:["كم مشاها غاندي في مسيرة الملح","24 يومًا من 12 مارس إلى 6 أبريل 1930. سُجن أكثر من 60 ألف شخص في الحملة."],
 teresa:["بيتًا تديرها مرسلات المحبة التي أسستها الأم تيريزا","حتى 2023، في 139 بلدًا. تأسست في كلكتا عام 1950."],
 pilgrim:["كم مشتها «حاجّة السلام» من أجل السلام","منذ 1953. أكثر من 25 ألف ميل حين توقفت عن العدّ في 1964؛ ومشت 28 عامًا إجمالًا."]}}};
Object.keys(FEATT).forEach(k=>Object.assign(P[k],FEATT[k]));
const HUM3={
ja:{poster:["人以上の子どもが毎年、平和のポスターを描く","ライオンズクラブ国際平和ポスター・コンテスト。1988年から。11〜13歳。"],youth:["点の作品が、広島市の「ユースからのメッセージ」に寄せられた","平和について子どもから高校生までが考えた作品。2025年度、第26回。"]},
en:{poster:["children and more draw a peace poster every year","Lions International Peace Poster Contest, since 1988, ages 11–13."],youth:["works sent to Hiroshima City's “Message from Youth”","Children up to high-school age on peace. FY2025, the 26th year."]},
zh:{poster:["多名儿童每年绘制和平海报","狮子会国际和平海报比赛，始于1988年，11至13岁。"],youth:["件作品寄给广岛市“来自青少年的讯息”","儿童至高中生围绕和平的作品。2025年度，第26届。"]},
ko:{poster:["명 이상의 어린이가 해마다 평화 포스터를 그린다","라이온스 국제 평화 포스터 콘테스트. 1988년부터. 11~13세."],youth:["점의 작품이 히로시마시 '유스의 메시지'에 모였다","어린이부터 고등학생까지 평화에 관한 작품. 2025년도, 제26회."]},
es:{poster:["niños y más dibujan cada año un cartel por la paz","Concurso Internacional de Carteles por la Paz de los Leones, desde 1988, 11–13 años."],youth:["obras enviadas a «Mensaje de la juventud» de la ciudad de Hiroshima","De niños a estudiantes de bachillerato, sobre la paz. Año fiscal 2025, 26.ª edición."]},
fr:{poster:["enfants et plus dessinent chaque année une affiche pour la paix","Concours international d'affiches pour la paix des Lions, depuis 1988, 11–13 ans."],youth:["œuvres envoyées au « Message de la jeunesse » de la ville d'Hiroshima","Des enfants aux lycéens, sur la paix. Exercice 2025, 26e édition."]},
pt:{poster:["crianças e mais desenham todo ano um cartaz pela paz","Concurso Internacional de Cartazes pela Paz dos Lions, desde 1988, 11–13 anos."],youth:["obras enviadas à “Mensagem da juventude” da cidade de Hiroshima","De crianças a estudantes do ensino médio, sobre a paz. Ano fiscal 2025, 26ª edição."]},
ar:{poster:["طفل وأكثر يرسمون كل عام ملصقًا للسلام","مسابقة ملصقات السلام الدولية لنوادي الليونز منذ 1988، للأعمار 11–13."],youth:["عملًا أُرسلت إلى «رسالة من الشباب» في مدينة هيروشيما","من الأطفال حتى طلاب الثانوية عن السلام. السنة المالية 2025، الدورة 26."]}};
Object.keys(HUM3).forEach(k=>{if(P[k].hum)Object.assign(P[k].hum,HUM3[k])});
const NOWT={
ja:{nowH:"いま",nowFoot:n=>`見出しに平和や愛の語を含むニュースの最新${n}件。毎日集めて、新しい順に並べる。見出しは原語のまま。選んだり評価したりはしていない。`},
en:{nowH:"Now",nowFoot:n=>`The latest ${n} news items with a peace or love word in the headline, gathered daily, newest first. Headlines are in their original language. Nothing is chosen or ranked.`},
zh:{nowH:"此刻",nowFoot:n=>`标题含有和平或爱等词语的最新${n}条新闻，每日收集，按时间倒序排列。标题保留原文，不作挑选或评价。`},
ko:{nowH:"지금",nowFoot:n=>`제목에 평화나 사랑의 낱말이 든 최신 뉴스 ${n}건. 매일 모아 최신순으로 놓는다. 제목은 원어 그대로이며, 고르거나 평가하지 않았다.`},
es:{nowH:"Ahora",nowFoot:n=>`Las ${n} noticias más recientes con una palabra de paz o amor en el titular, recogidas a diario, de la más nueva a la más antigua. Titulares en su idioma original. Nada se elige ni se clasifica.`},
fr:{nowH:"Maintenant",nowFoot:n=>`Les ${n} dernières informations dont le titre contient un mot de paix ou d'amour, recueillies chaque jour, des plus récentes aux plus anciennes. Titres dans leur langue d'origine. Rien n'est choisi ni classé.`},
pt:{nowH:"Agora",nowFoot:n=>`As ${n} notícias mais recentes com uma palavra de paz ou amor no título, reunidas diariamente, da mais nova à mais antiga. Títulos no idioma original. Nada é escolhido ou classificado.`},
ar:{nowH:"الآن",nowFoot:n=>`أحدث ${n} خبرًا في عنوانها كلمة سلام أو حب، تُجمع يوميًا من الأحدث إلى الأقدم. العناوين بلغتها الأصلية. لا انتقاء ولا ترتيب.`}};
Object.keys(NOWT).forEach(k=>Object.assign(P[k],NOWT[k]));
const GDT={ja:{gdl:["本の記事が、この24時間に世界のニュースで愛に触れた","GDELT が集める世界のニュースのうち、love などの語を含む記事。"],gdp:["本の記事が、この24時間に世界のニュースで平和に触れた","GDELT が集める世界のニュースのうち、peace などの語を含む記事。"]},
en:{gdl:["news articles touched on love in the last 24 hours","Articles with love and related words among world news collected by GDELT."],gdp:["news articles touched on peace in the last 24 hours","Articles with peace and related words among world news collected by GDELT."]},
zh:{gdl:["篇新闻报道在过去24小时提及爱","GDELT 收集的全球新闻中含 love 等词的报道。"],gdp:["篇新闻报道在过去24小时提及和平","GDELT 收集的全球新闻中含 peace 等词的报道。"]},
ko:{gdl:["건의 기사가 지난 24시간 세계 뉴스에서 사랑을 다뤘다","GDELT가 모으는 세계 뉴스 중 love 등의 낱말이 든 기사."],gdp:["건의 기사가 지난 24시간 세계 뉴스에서 평화를 다뤘다","GDELT가 모으는 세계 뉴스 중 peace 등의 낱말이 든 기사."]},
es:{gdl:["noticias mencionaron el amor en las últimas 24 horas","Artículos con love y palabras afines en las noticias mundiales que reúne GDELT."],gdp:["noticias mencionaron la paz en las últimas 24 horas","Artículos con peace y palabras afines en las noticias mundiales que reúne GDELT."]},
fr:{gdl:["articles ont évoqué l'amour ces dernières 24 heures","Articles contenant love et mots voisins dans l'actualité mondiale recueillie par GDELT."],gdp:["articles ont évoqué la paix ces dernières 24 heures","Articles contenant peace et mots voisins dans l'actualité mondiale recueillie par GDELT."]},
pt:{gdl:["notícias mencionaram o amor nas últimas 24 horas","Artigos com love e palavras afins nas notícias mundiais reunidas pelo GDELT."],gdp:["notícias mencionaram a paz nas últimas 24 horas","Artigos com peace e palavras afins nas notícias mundiais reunidas pelo GDELT."]},
ar:{gdl:["مقالًا إخباريًا تناول الحب في آخر 24 ساعة","مقالات فيها love وكلمات قريبة ضمن الأخبار العالمية التي يجمعها GDELT."],gdp:["مقالًا إخباريًا تناول السلام في آخر 24 ساعة","مقالات فيها peace وكلمات قريبة ضمن الأخبار العالمية التي يجمعها GDELT."]}};
Object.keys(GDT).forEach(k=>{if(P[k].tal)Object.assign(P[k].tal,GDT[k])});
const CNTH2={ja:"人類と LOVE & PEACE の痕跡を集める",en:"Gathering the traces of humanity and LOVE & PEACE",zh:"收集人类与 LOVE & PEACE 的痕迹",ko:"인류와 LOVE & PEACE의 흔적을 모으다",es:"Reunir las huellas de la humanidad y LOVE & PEACE",fr:"Rassembler les traces de l'humanité et de LOVE & PEACE",pt:"Reunir os vestígios da humanidade e LOVE & PEACE",ar:"جمع آثار البشرية و LOVE & PEACE"};
Object.keys(CNTH2).forEach(k=>P[k].cntH=CNTH2[k]);
// Visitor-facing wording (たか 2026-11-30: 作り手のメモではなく、訪れた人に向けた文に)
const VOICE={
ja:{mPlace:"国や地域で区切らず、記録のあった場所だけを点で示しています。",mExp:"1件から始めて、つながりや同じ時代、同じ分野の前後へと移っていけます。",prompt:"分野を選ぶか言葉を入れると、一覧が出ます。",
 netCap:(n,c,l,r)=>`${n}件の記録が${c}の分野に広がり、${l}本の線でつながっています。中心ほど古く、外側ほど新しい記録です。輪と輪の間が広い時代ほど、多くの記録が残っています。記録は年の順に現れ、つながりのある記録どうしが引き寄せ合うので、記録が加わるたびに形が変わります。線の上を流れる粒は、古い記録から新しい記録へ向かっています。${r?"線は Wikidata に記された関係（同じ作者、同じ場所、同じ賞、全体と部分、同じ出来事など）です。":"線は同じ場所、同じ出典、ノーベル平和賞、影響関係をもとに引いています。"}点に触れると中身が見られ、押すと出典へ進めます。`,
 mImg:"全{t}件のうち{n}件に、自由に使える画像があります。",imgFoot:"画像は Wikimedia Commons から。それぞれに作者、ライセンス、元のページを添えています。",dayNote:"日付までわかる記録だけを載せています。年しかわからない記録（{n}件）はここには出ません。",
 chrHint:"ドラッグで前後に動かせます。ピンチ、Ctrl＋スクロール、ダブルクリックで拡大できます。記録が多い時代ほど点が高く積み上がり、名前が読める幅まで寄ると名前が出ます。下の帯は全期間で、枠がいま見ている範囲です。",
 chrMany:(c,m)=>`この範囲には${c}件あります。${m}件以下になるまで期間を狭めると、一覧が出ます。`,
 cntFoot:"どの数字も外部の公開資料からとり、取り組みが始まった年の順に並べています。数字は各出典に書かれた時点のものです。",
 sampleNote:(t,s)=>`全${t}件のうち、無作為に選んだ${s}件を表示しています。`,colNote:d=>`${d} 時点で、このサイトが集めた数です。毎日増えていきます。`,talFoot:d=>`公開されているデータベースを、このサイトが毎日数えています。${d} 時点。`,
 netSample:(p,s)=>`年と分野がわかる${p}件から、無作為に選んだ${s}件を描いています。分野の横の数字は全件の数です。`,
 netSampleL:(p,k,s)=>`年と分野がわかる${p}件から、ほかの記録とつながりのある${k}件を優先して、無作為に選んだ${s}件を描いています。分野の横の数字は全件の数です。`,
 massNote:(n,a,b,u)=>`点の1つ1つが1件の記録です。全${n}件を、古いもの（${a}）から新しいもの（${b}）へ並べています。${u?`年がわからない${u}件は、最後に薄い点で置いています。`:""}`,
 dustNote:n=>`後ろに広がる細かな点は、年がわかる全${n}件の記録です。1点が1件で、それぞれの年の輪の上、分野の塊のまわりにあります。`,
 chrListSample:k=>`点はすべての記録です。名前と一覧は、表示用に選んだ${k}件から出しています。`,
 ftFoot:"どの数字も外部の資料からとり、その人が始めた年の順に並べています。伝承や推定による数字には、そう記しています。",
 nowFoot:n=>`平和や愛にふれた最新のニュース${n}件です。毎日集めて、新しいものから並べています。見出しは元の言葉のまま、選んだり順位をつけたりはしていません。`},
en:{mPlace:"Places are shown as points only, without dividing the world into countries or regions.",mExp:"Start from one record and move on to its connections, its time and the records around it in its field.",prompt:"Choose a field or type some words to see a list.",
 netCap:(n,c,l,r)=>`${n} records across ${c} fields, joined by ${l} lines. The oldest sit at the centre and the newest at the edge. Where the rings are far apart, that era left many records. Records appear in order of year, and connected records draw together, so the shape changes as each one arrives. The grains on the lines travel from the older record to the newer one. ${r?"Lines are relations recorded in Wikidata, such as the same creator, the same place, the same award, part and whole, or the same event.":"Lines join records that share a place, a source, the Nobel Peace Prize or a stated influence."} Hover a point to see what it is; select it to open the source.`,
 mImg:"{n} of {t} records have an openly licensed image.",imgFoot:"Images come from Wikimedia Commons, each with its author, licence and original page.",dayNote:"Only records with a known day appear here. The {n} records known only by year do not.",
 chrHint:"Drag to move. Pinch, Ctrl + scroll or double-click to zoom. The busier an era, the higher its dots pile up; zoom in far enough and names appear. The strip below covers all time, with a frame around what you are viewing.",
 chrMany:(c,m)=>`There are ${c} records in this range. Narrow it to ${m} or fewer to see a list.`,
 cntFoot:"Every figure comes from a public source outside this site, listed by the year each effort began, and is as of the date that source gives.",
 sampleNote:(t,s)=>`Showing ${s} records chosen at random from all ${t}.`,colNote:d=>`Collected by this site as of ${d}. The number grows every day.`,talFoot:d=>`This site counts these public databases every day. As of ${d}.`,
 netSample:(p,s)=>`Drawn from ${s} records chosen at random among the ${p} with a known year and field. The number beside each field counts all records.`,
 netSampleL:(p,k,s)=>`Drawn from ${s} records chosen at random among the ${p} with a known year and field, starting with the ${k} connected to other records. The number beside each field counts all records.`,
 massNote:(n,a,b,u)=>`Each dot is one record: all ${n}, from the oldest (${a}) to the newest (${b}).${u?` The ${u} with no known year are the pale dots at the end.`:""}`,
 dustNote:n=>`The fine grains behind are all ${n} records with a known year, one grain each, on their year's ring around their field.`,
 chrListSample:k=>`The dots are every record. Names and the list come from the ${k} records chosen for display.`,
 ftFoot:"Every figure comes from a source outside this site, listed by the year each person began. Figures that rest on legend or estimate are marked as such.",
 nowFoot:n=>`The latest ${n} news stories touching on peace or love, gathered every day and listed newest first. Headlines are in their original language, and none are picked or ranked.`},
zh:{mPlace:"不按国家或地区划分，只用点标出记录所在的地方。",mExp:"从一条记录出发，可以走向与它相连的记录、同一时代的记录，以及同一领域中的前后记录。",prompt:"选择领域或输入词语，就会出现列表。",
 netCap:(n,c,l,r)=>`${n}条记录分布在${c}个领域，由${l}条线相连。越靠中心越早，越靠外缘越新。年轮之间越宽的时代，留下的记录越多。记录按年份依次出现，相连的记录彼此靠拢，因此每增加一条，形状都会改变。线上流动的粒子从较早的记录流向较新的记录。${r?"连线是 Wikidata 记载的关系，如同一作者、同一地点、同一奖项、整体与部分、同一事件等。":"连线依据相同地点、相同出处、诺贝尔和平奖和影响关系。"}将指针移到点上可看内容，点击可打开出处。`,
 mImg:"{t}条记录中有{n}条附有可自由使用的图像。",imgFoot:"图像来自 Wikimedia Commons，每张都注明作者、许可和原始页面。",dayNote:"这里只列出知道具体日期的记录。只知道年份的{n}条记录不在此列。",
 chrHint:"拖动可前后移动。双指缩放、Ctrl+滚轮或双击可放大。记录越多的时代，点堆得越高；放大到能读出名称时，名称就会出现。下方的条带是全部时期，框内是正在查看的范围。",
 chrMany:(c,m)=>`这一范围内有${c}条记录。把时期缩小到${m}条以内，就会出现列表。`,
 cntFoot:"每个数字都来自外部公开资料，按各项行动开始的年份排列，时间以各出处所写为准。",
 sampleNote:(t,s)=>`显示从全部${t}条中随机选出的${s}条。`,colNote:d=>`截至${d}，本站收集到的数量。每天都在增加。`,talFoot:d=>`本站每天统计这些公开数据库。截至${d}。`,
 netSample:(p,s)=>`从已知年份和领域的${p}条中随机选出${s}条绘制。领域旁的数字是全部记录的条数。`,
 netSampleL:(p,k,s)=>`从已知年份和领域的${p}条中，优先选取与其他记录相连的${k}条，随机选出${s}条绘制。领域旁的数字是全部记录的条数。`,
 massNote:(n,a,b,u)=>`每个点是一条记录：全部${n}条，从最早（${a}）到最新（${b}）。${u?`年份不明的${u}条是最后的浅色点。`:""}`,
 dustNote:n=>`背景中的细点是已知年份的全部${n}条记录，一点一条，位于各自年份的圆环上、所属领域的周围。`,
 chrListSample:k=>`点代表全部记录。名称和列表来自为展示而选出的${k}条。`,
 ftFoot:"每个数字都来自外部资料，按此人开始的年份排列。来自传说或估计的数字会注明。",
 nowFoot:n=>`涉及和平或爱的最新${n}条新闻。每天收集，按时间从新到旧排列。标题保留原文，没有挑选或排名。`},
ko:{mPlace:"국가나 지역으로 나누지 않고, 기록이 있던 곳만 점으로 보여 줍니다.",mExp:"한 건에서 시작해 연결된 기록, 같은 시대, 같은 분야의 앞뒤로 옮겨 갈 수 있습니다.",prompt:"분야를 고르거나 낱말을 넣으면 목록이 나옵니다.",
 netCap:(n,c,l,r)=>`${n}건의 기록이 ${c}개 분야에 걸쳐 ${l}개의 선으로 이어져 있습니다. 가운데일수록 오래되고 바깥일수록 최근 기록입니다. 고리 사이가 넓은 시대일수록 많은 기록이 남아 있습니다. 기록은 연도 순으로 나타나고 연결된 기록끼리 끌어당기므로, 기록이 더해질 때마다 모양이 바뀝니다. 선 위를 흐르는 알갱이는 오래된 기록에서 새 기록으로 향합니다. ${r?"선은 Wikidata에 기록된 관계(같은 작자, 같은 장소, 같은 상, 전체와 부분, 같은 사건 등)입니다.":"선은 같은 장소, 같은 출처, 노벨 평화상, 영향 관계를 바탕으로 그었습니다."} 점에 올리면 내용을 볼 수 있고, 누르면 출처로 갈 수 있습니다.`,
 mImg:"{t}건 중 {n}건에 자유롭게 쓸 수 있는 이미지가 있습니다.",imgFoot:"이미지는 Wikimedia Commons에서 가져왔고, 각각 작성자, 라이선스, 원래 페이지를 붙였습니다.",dayNote:"날짜까지 아는 기록만 싣습니다. 연도만 아는 기록({n}건)은 여기에 나오지 않습니다.",
 chrHint:"끌어서 앞뒤로 움직일 수 있습니다. 핀치, Ctrl+스크롤, 더블클릭으로 확대합니다. 기록이 많은 시대일수록 점이 높이 쌓이고, 이름을 읽을 수 있을 만큼 다가가면 이름이 나옵니다. 아래 띠는 전체 기간이며, 틀이 지금 보는 범위입니다.",
 chrMany:(c,m)=>`이 범위에는 ${c}건이 있습니다. ${m}건 이하가 되도록 기간을 좁히면 목록이 나옵니다.`,
 cntFoot:"모든 숫자는 외부 공개 자료에서 가져왔고, 노력이 시작된 해의 순으로 놓았습니다. 시점은 각 출처에 적힌 대로입니다.",
 sampleNote:(t,s)=>`전체 ${t}건 중 무작위로 고른 ${s}건을 보여 줍니다.`,colNote:d=>`${d} 기준, 이 사이트가 모은 수입니다. 날마다 늘어납니다.`,talFoot:d=>`이 사이트가 공개 데이터베이스를 날마다 셉니다. ${d} 기준.`,
 netSample:(p,s)=>`연도와 분야를 아는 ${p}건 중 무작위로 고른 ${s}건을 그렸습니다. 분야 옆 숫자는 전체 건수입니다.`,
 netSampleL:(p,k,s)=>`연도와 분야를 아는 ${p}건 중 다른 기록과 연결된 ${k}건을 우선해 무작위로 고른 ${s}건을 그렸습니다. 분야 옆 숫자는 전체 건수입니다.`,
 massNote:(n,a,b,u)=>`점 하나가 기록 한 건입니다. 전체 ${n}건을 가장 오래된 것(${a})부터 최근 것(${b})까지 놓았습니다.${u?` 연도를 모르는 ${u}건은 마지막의 옅은 점입니다.`:""}`,
 dustNote:n=>`뒤에 펼쳐진 작은 점들은 연도를 아는 전체 ${n}건의 기록입니다. 한 점이 한 건이며, 각자의 연도 고리 위, 분야 덩어리 주변에 있습니다.`,
 chrListSample:k=>`점은 모든 기록입니다. 이름과 목록은 표시용으로 고른 ${k}건에서 나옵니다.`,
 ftFoot:"모든 숫자는 외부 자료에서 가져왔고, 그 사람이 시작한 해의 순으로 놓았습니다. 전승이나 추정에 의한 숫자는 그렇게 표시했습니다.",
 nowFoot:n=>`평화나 사랑을 다룬 최신 뉴스 ${n}건입니다. 날마다 모아 최신순으로 놓습니다. 제목은 원어 그대로이며, 고르거나 순위를 매기지 않았습니다.`},
es:{mPlace:"Los lugares se muestran solo como puntos, sin dividir el mundo en países ni regiones.",mExp:"Empieza por un registro y pasa a sus conexiones, a su época y a los registros cercanos de su campo.",prompt:"Elige un campo o escribe palabras para ver una lista.",
 netCap:(n,c,l,r)=>`${n} registros en ${c} campos, unidos por ${l} líneas. Los más antiguos están en el centro y los más recientes en el borde. Donde los anillos se separan, esa época dejó muchos registros. Los registros aparecen por orden de año y los conectados se atraen, así que la forma cambia con cada uno. Los granos de las líneas van del registro más antiguo al más reciente. ${r?"Las líneas son relaciones registradas en Wikidata, como el mismo autor, el mismo lugar, el mismo premio, parte y todo, o el mismo acontecimiento.":"Las líneas unen registros que comparten lugar, fuente, el Premio Nobel de la Paz o una influencia documentada."} Pasa sobre un punto para ver qué es; selecciónalo para abrir la fuente.`,
 mImg:"{n} de {t} registros tienen una imagen con licencia libre.",imgFoot:"Imágenes de Wikimedia Commons, cada una con su autor, licencia y página original.",dayNote:"Aquí solo aparecen registros con día conocido. Los {n} conocidos solo por el año no aparecen.",
 chrHint:"Arrastra para moverte. Pellizca, usa Ctrl + rueda o haz doble clic para ampliar. Cuanto más concurrida una época, más alto se apilan sus puntos; al acercarte lo suficiente aparecen los nombres. La franja inferior abarca todo el tiempo, con un marco en lo que estás viendo.",
 chrMany:(c,m)=>`Hay ${c} registros en este intervalo. Redúcelo a ${m} o menos para ver una lista.`,
 cntFoot:"Cada cifra procede de una fuente pública externa, ordenada por el año en que empezó cada esfuerzo, y corresponde a la fecha que da esa fuente.",
 sampleNote:(t,s)=>`Se muestran ${s} registros elegidos al azar entre los ${t}.`,colNote:d=>`Reunidos por este sitio a ${d}. La cifra crece cada día.`,talFoot:d=>`Este sitio cuenta estas bases de datos públicas cada día. A ${d}.`,
 netSample:(p,s)=>`Dibujado con ${s} registros elegidos al azar entre los ${p} con año y campo conocidos. El número junto a cada campo cuenta todos los registros.`,
 netSampleL:(p,k,s)=>`Dibujado con ${s} registros elegidos al azar entre los ${p} con año y campo conocidos, empezando por los ${k} conectados con otros. El número junto a cada campo cuenta todos los registros.`,
 massNote:(n,a,b,u)=>`Cada punto es un registro: los ${n}, del más antiguo (${a}) al más reciente (${b}).${u?` Los ${u} sin año conocido son los puntos pálidos del final.`:""}`,
 dustNote:n=>`Los granos finos del fondo son los ${n} registros con año conocido, uno por registro, en el anillo de su año alrededor de su campo.`,
 chrListSample:k=>`Los puntos son todos los registros. Los nombres y la lista salen de los ${k} elegidos para mostrarse.`,
 ftFoot:"Cada cifra procede de una fuente externa, ordenada por el año en que empezó cada persona. Las basadas en la tradición o en estimaciones lo indican.",
 nowFoot:n=>`Las ${n} noticias más recientes sobre la paz o el amor, reunidas cada día y ordenadas de la más nueva a la más antigua. Los titulares van en su idioma original y no se eligen ni se clasifican.`},
fr:{mPlace:"Les lieux sont de simples points, sans découper le monde en pays ni en régions.",mExp:"Partez d'une fiche et passez à ses liens, à son époque et aux fiches voisines de son domaine.",prompt:"Choisissez un domaine ou saisissez des mots pour afficher une liste.",
 netCap:(n,c,l,r)=>`${n} fiches dans ${c} domaines, reliées par ${l} lignes. Les plus anciennes au centre, les plus récentes au bord. Là où les anneaux s'écartent, l'époque a laissé beaucoup de fiches. Les fiches apparaissent par ordre d'année et celles qui sont liées se rapprochent : la forme change à chaque nouvelle fiche. Les grains sur les lignes vont de la fiche ancienne vers la plus récente. ${r?"Les lignes sont des relations inscrites dans Wikidata : même auteur, même lieu, même prix, partie et tout, même événement, etc.":"Les lignes relient des fiches qui partagent un lieu, une source, le prix Nobel de la paix ou une influence attestée."} Survolez un point pour le découvrir ; touchez-le pour ouvrir la source.`,
 mImg:"{n} des {t} fiches ont une image sous licence libre.",imgFoot:"Images issues de Wikimedia Commons, chacune avec son auteur, sa licence et sa page d'origine.",dayNote:"Seules les fiches dont le jour est connu apparaissent ici. Les {n} connues seulement par l'année n'y figurent pas.",
 chrHint:"Faites glisser pour vous déplacer. Pincez, Ctrl + molette ou double-clic pour zoomer. Plus une époque est riche, plus ses points s'empilent ; en zoomant assez, les noms apparaissent. La bande du bas couvre toute la période, avec un cadre sur ce que vous regardez.",
 chrMany:(c,m)=>`${c} fiches dans cette plage. Réduisez-la à ${m} ou moins pour afficher une liste.`,
 cntFoot:"Chaque chiffre vient d'une source publique extérieure, dans l'ordre de l'année où chaque action a commencé, à la date indiquée par la source.",
 sampleNote:(t,s)=>`${s} fiches tirées au hasard parmi les ${t}.`,colNote:d=>`Rassemblées par ce site au ${d}. Le nombre augmente chaque jour.`,talFoot:d=>`Ce site compte chaque jour dans ces bases de données publiques. Au ${d}.`,
 netSample:(p,s)=>`Dessiné à partir de ${s} fiches tirées au hasard parmi les ${p} dont l'année et le domaine sont connus. Le nombre à côté de chaque domaine compte toutes les fiches.`,
 netSampleL:(p,k,s)=>`Dessiné à partir de ${s} fiches tirées au hasard parmi les ${p} dont l'année et le domaine sont connus, en commençant par les ${k} liées à d'autres. Le nombre à côté de chaque domaine compte toutes les fiches.`,
 massNote:(n,a,b,u)=>`Chaque point est une fiche : les ${n}, de la plus ancienne (${a}) à la plus récente (${b}).${u?` Les ${u} sans année connue sont les points pâles à la fin.`:""}`,
 dustNote:n=>`Les grains fins à l'arrière-plan sont les ${n} fiches dont l'année est connue, un grain chacune, sur l'anneau de leur année autour de leur domaine.`,
 chrListSample:k=>`Les points sont toutes les fiches. Les noms et la liste viennent des ${k} fiches retenues pour l'affichage.`,
 ftFoot:"Chaque chiffre vient d'une source extérieure, dans l'ordre de l'année où chaque personne a commencé. Ceux qui reposent sur une tradition ou une estimation sont signalés.",
 nowFoot:n=>`Les ${n} dernières informations touchant à la paix ou à l'amour, recueillies chaque jour, des plus récentes aux plus anciennes. Les titres restent dans leur langue d'origine ; aucun n'est choisi ni classé.`},
pt:{mPlace:"Os lugares aparecem só como pontos, sem dividir o mundo em países ou regiões.",mExp:"Comece por um registro e passe às suas conexões, à sua época e aos registros vizinhos do seu campo.",prompt:"Escolha um campo ou digite palavras para ver uma lista.",
 netCap:(n,c,l,r)=>`${n} registros em ${c} campos, ligados por ${l} linhas. Os mais antigos ficam no centro e os mais novos na borda. Onde os anéis se afastam, aquela época deixou muitos registros. Os registros surgem por ordem de ano e os ligados se aproximam, então a forma muda a cada novo registro. Os grãos nas linhas vão do registro mais antigo ao mais novo. ${r?"As linhas são relações registradas no Wikidata, como mesmo autor, mesmo lugar, mesmo prêmio, parte e todo ou mesmo evento.":"As linhas ligam registros que compartilham lugar, fonte, o Prêmio Nobel da Paz ou uma influência registrada."} Passe sobre um ponto para ver o que é; toque para abrir a fonte.`,
 mImg:"{n} de {t} registros têm uma imagem com licença livre.",imgFoot:"Imagens do Wikimedia Commons, cada uma com autor, licença e página original.",dayNote:"Aqui só aparecem registros com dia conhecido. Os {n} conhecidos apenas pelo ano não aparecem.",
 chrHint:"Arraste para mover. Faça pinça, use Ctrl + rolagem ou clique duas vezes para ampliar. Quanto mais movimentada a época, mais alto os pontos se empilham; aproximando o bastante, os nomes aparecem. A faixa de baixo cobre todo o tempo, com uma moldura no que você está vendo.",
 chrMany:(c,m)=>`Há ${c} registros neste intervalo. Reduza para ${m} ou menos para ver uma lista.`,
 cntFoot:"Cada número vem de uma fonte pública externa, na ordem do ano em que cada esforço começou, com a data que a fonte informa.",
 sampleNote:(t,s)=>`Mostrando ${s} registros escolhidos ao acaso entre os ${t}.`,colNote:d=>`Reunidos por este site até ${d}. O número cresce todos os dias.`,talFoot:d=>`Este site conta estas bases de dados públicas todos os dias. Em ${d}.`,
 netSample:(p,s)=>`Desenhado com ${s} registros escolhidos ao acaso entre os ${p} com ano e campo conhecidos. O número ao lado de cada campo conta todos os registros.`,
 netSampleL:(p,k,s)=>`Desenhado com ${s} registros escolhidos ao acaso entre os ${p} com ano e campo conhecidos, começando pelos ${k} ligados a outros. O número ao lado de cada campo conta todos os registros.`,
 massNote:(n,a,b,u)=>`Cada ponto é um registro: todos os ${n}, do mais antigo (${a}) ao mais novo (${b}).${u?` Os ${u} sem ano conhecido são os pontos claros no fim.`:""}`,
 dustNote:n=>`Os grãos finos ao fundo são os ${n} registros com ano conhecido, um por registro, no anel do seu ano em torno do seu campo.`,
 chrListSample:k=>`Os pontos são todos os registros. Os nomes e a lista vêm dos ${k} escolhidos para exibição.`,
 ftFoot:"Cada número vem de uma fonte externa, na ordem do ano em que cada pessoa começou. Os que se baseiam em tradição ou estimativa são indicados.",
 nowFoot:n=>`As ${n} notícias mais recentes sobre paz ou amor, reunidas todos os dias, da mais nova à mais antiga. Os títulos ficam no idioma original e nenhum é escolhido ou classificado.`},
ar:{mPlace:"تظهر الأماكن نقاطًا فقط، دون تقسيم العالم إلى بلدان أو مناطق.",mExp:"ابدأ من سجل واحد وانتقل إلى صلاته وعصره والسجلات المجاورة في مجاله.",prompt:"اختر مجالًا أو اكتب كلمات لعرض قائمة.",
 netCap:(n,c,l,r)=>`${n} سجلًا في ${c} مجالًا، تربطها ${l} خطًا. الأقدم في المركز والأحدث عند الحافة. حيث تتباعد الحلقات ترك ذلك العصر سجلات كثيرة. تظهر السجلات بترتيب السنين وتتقارب المترابطة منها، فيتغير الشكل مع كل سجل جديد. الحبيبات على الخطوط تمضي من السجل الأقدم إلى الأحدث. ${r?"الخطوط علاقات مسجلة في ويكي بيانات، مثل المؤلف نفسه والمكان نفسه والجائزة نفسها والجزء والكل والحدث نفسه.":"تربط الخطوط سجلات تشترك في مكان أو مصدر أو جائزة نوبل للسلام أو تأثير موثق."} مرّر فوق نقطة لترى ما هي، واضغطها لفتح المصدر.`,
 mImg:"لـ {n} من أصل {t} سجلًا صورة بترخيص حر.",imgFoot:"الصور من ويكيميديا كومنز، ولكل منها مؤلفها وترخيصها وصفحتها الأصلية.",dayNote:"تظهر هنا السجلات المعروفة اليوم فقط. السجلات {n} المعروفة بالسنة وحدها لا تظهر.",
 chrHint:"اسحب للتنقل. اضغط بإصبعين أو استخدم Ctrl مع التمرير أو انقر مرتين للتكبير. كلما ازدحم العصر ارتفعت نقاطه؛ وعند التكبير بما يكفي تظهر الأسماء. الشريط السفلي يغطي الزمن كله، والإطار حول ما تشاهده.",
 chrMany:(c,m)=>`في هذا النطاق ${c} سجلًا. ضيّقه إلى ${m} أو أقل لعرض قائمة.`,
 cntFoot:"كل رقم من مصدر عام خارج هذا الموقع، مرتب بالسنة التي بدأ فيها كل جهد، وبالتاريخ الذي يذكره المصدر.",
 sampleNote:(t,s)=>`نعرض ${s} سجلًا اختيرت عشوائيًا من بين ${t}.`,colNote:d=>`ما جمعه هذا الموقع حتى ${d}. يزداد العدد كل يوم.`,talFoot:d=>`يعدّ هذا الموقع قواعد البيانات العامة هذه كل يوم. حتى ${d}.`,
 netSample:(p,s)=>`رُسم من ${s} سجلًا اختيرت عشوائيًا من بين ${p} معروفة السنة والمجال. الرقم بجانب كل مجال يعدّ كل السجلات.`,
 netSampleL:(p,k,s)=>`رُسم من ${s} سجلًا اختيرت عشوائيًا من بين ${p} معروفة السنة والمجال، بدءًا بـ ${k} مرتبطة بسجلات أخرى. الرقم بجانب كل مجال يعدّ كل السجلات.`,
 massNote:(n,a,b,u)=>`كل نقطة سجل واحد: جميع السجلات ${n}، من الأقدم (${a}) إلى الأحدث (${b}).${u?` السجلات ${u} مجهولة السنة هي النقاط الباهتة في النهاية.`:""}`,
 dustNote:n=>`الحبيبات الدقيقة في الخلفية هي جميع السجلات ${n} المعروفة السنة، حبيبة لكل سجل، على حلقة سنتها حول مجالها.`,
 chrListSample:k=>`النقاط هي كل السجلات. الأسماء والقائمة من ${k} سجلًا اختيرت للعرض.`,
 ftFoot:"كل رقم من مصدر خارجي، مرتب بالسنة التي بدأ فيها كل شخص. ما يقوم على رواية متوارثة أو تقدير مشار إليه.",
 nowFoot:n=>`أحدث ${n} خبرًا عن السلام أو الحب، تُجمع كل يوم من الأحدث إلى الأقدم. العناوين بلغتها الأصلية، ولا يُنتقى منها شيء ولا يُرتب.`}};
Object.keys(VOICE).forEach(k=>Object.assign(P[k],VOICE[k]));
(()=>{const J=P.ja,R={
"戦争そのものではなく、平和を望み、考え、実践した人類の営みを主役にする。":"戦争そのものではなく、平和を望み、考え、実践してきた人々の営みを中心に置きます。",
"思想への賛同を求めるより、参照可能な事実を提示する。":"考えへの賛同を求めるのではなく、確かめられる事実を示します。",
"特定の国家、宗教、思想に偏らない。":"特定の国、宗教、思想に偏りません。",
"出典・原典・調査方法・権利情報を明示する。":"出典、原典、調べ方、権利の情報を明らかにします。",
"思想、作品、場所、合意、組織、人物、出来事など、平和または愛に向けた営み1つを1件と数える。":"考え、作品、場所、合意、組織、人物、出来事など、平和や愛に向けた営み1つを1件と数えています。",
"発表・設立・出来事の場所を座標で持つ。国や地域で区切って数えない。":"発表や設立、出来事のあった場所を座標で持っています。国や地域で区切って数えることはしません。",
"未確認は、出典とメディア種別を編集者がまだ確認していないもの。内容の良し悪しは確認しない。":"「未確認」は、出典と種類をまだ編集者が確かめていない痕跡です。内容の良し悪しは判断しません。",
"パブリックドメイン、CC0、CC BY、CC BY-SAの画像だけを載せる。作者・ライセンス・原典ページを必ず表示する。団体のロゴや紋章は載せない。":"載せるのは、パブリックドメイン、CC0、CC BY、CC BY-SA の画像だけです。作者、ライセンス、元のページを必ず添えます。団体のロゴや紋章は載せません。"};
const fix=a=>Array.isArray(a)?a.map(x=>Array.isArray(x)?x.map(s=>R[s]||s):(R[x]||x)):a;
window.JAFIX=fix;
J.polNote="良い面を中心にしても、都合の悪い事実は消しません。たとえば知覧なら、戦争の悲惨さや背景を隠さず、その記憶が平和への意思としてどう受け継がれてきたかに目を向けます。";
J.dayNone="この日の記録は、まだありません。";J.mChr=n=>`${n}件を、年の順に並べています。`;J.wNoLinks="つながりは、まだ見つかっていません。"})();
const STANCE={ja:{stance:"このポータルでは「1」の意味や重さを語らない、比べない。「平和や愛に関心を寄せた」という共通の痕跡とし、ただ集め数える。"},
en:{stance:"This portal does not speak of the meaning or weight of each “1”, and does not compare them. Each is taken as a shared trace: someone turned their attention to peace or love. They are simply collected and counted."},
zh:{stance:"本门户不讲述每一个“1”的意义或分量，不加比较。把它们当作“曾关心和平或爱”的共同痕迹，只是收集、计数。"},
ko:{stance:"이 포털은 ‘1’의 의미나 무게를 말하지 않는다, 비교하지 않는다. ‘평화나 사랑에 관심을 기울였다’는 공통의 흔적으로 삼아, 그저 모으고 센다."},
es:{stance:"Este portal no habla del significado ni del peso de cada «1», no los compara. Los toma como una huella común: alguien dirigió su atención a la paz o al amor. Solo los reúne y los cuenta."},
fr:{stance:"Ce portail ne parle ni du sens ni du poids de chaque « 1 », ne les compare pas. Il les tient pour une trace commune : quelqu’un s’est tourné vers la paix ou l’amour. Il les rassemble et les compte, simplement."},
pt:{stance:"Este portal não fala do significado nem do peso de cada «1», não os compara. Toma-os como um vestígio comum: alguém voltou a atenção para a paz ou o amor. Apenas os reúne e conta."},
ar:{stance:"لا تتحدث هذه البوابة عن معنى كل «1» ولا عن وزنه، ولا تقارن بينها. تعدّها أثرًا مشتركًا: أحدٌ ما وجّه اهتمامه إلى السلام أو الحب. تجمعها وتعدّها فحسب."}};
Object.keys(STANCE).forEach(k=>Object.assign(P[k],STANCE[k]));
const CATCH={ja:{catchHint:"流れている画像をタップすると、止めて説明を読めます。",catchClose:"閉じる"},
en:{catchHint:"Tap a drifting image to stop it and read about it.",catchClose:"Close"},
zh:{catchHint:"点击漂过的图片，可让它停下并查看说明。",catchClose:"关闭"},
ko:{catchHint:"떠가는 이미지를 누르면 멈추고 설명을 읽을 수 있습니다.",catchClose:"닫기"},
es:{catchHint:"Toca una imagen en movimiento para detenerla y leer sobre ella.",catchClose:"Cerrar"},
fr:{catchHint:"Touchez une image qui passe pour l’arrêter et lire sa description.",catchClose:"Fermer"},
pt:{catchHint:"Toque numa imagem em movimento para pará-la e ler sobre ela.",catchClose:"Fechar"},
ar:{catchHint:"المس صورة عابرة لإيقافها وقراءة وصفها.",catchClose:"إغلاق"}};
Object.keys(CATCH).forEach(k=>Object.assign(P[k],CATCH[k]));
const SECN={
ja:{tNote:(a,u)=>`年がわかる${a}件を、時代ごとに数えています。時代の幅はそろえていません。${u!=="0"?`年がわからない${u}件は含みません。`:""}`,cNote:(k,r)=>`${k}の分野に分けて数えています。0件の分野は、まだ集められていません。${r?`分野が決まっていない${r}件は含みません。`:""}`,pNoteS:s=>`図に描いている${s}件のうち、場所がわかる記録を点で示しています。国や地域では区切りません。`},
en:{tNote:(a,u)=>`${a} records with a known year, counted by period. Periods are not of equal length.${u!=="0"?` ${u} records without a year are not included.`:""}`,cNote:(k,r)=>`Counted in ${k} fields. A field showing 0 has not been collected yet.${r?` ${r} records without a field are not included.`:""}`,pNoteS:s=>`Of the ${s} records drawn in the diagrams, those with a known place appear as points. The world is not divided into countries or regions.`},
zh:{tNote:(a,u)=>`按时代统计已知年份的${a}条记录。各时代的跨度并不相同。${u!=="0"?`未知年份的${u}条不计入。`:""}`,cNote:(k,r)=>`分为${k}个领域计数。显示0的领域尚未收集。${r?`未定领域的${r}条不计入。`:""}`,pNoteS:s=>`在图中绘制的${s}条记录里，已知地点的以点表示。不按国家或地区划分。`},
ko:{tNote:(a,u)=>`연도를 아는 ${a}건을 시대별로 셉니다. 시대의 폭은 같지 않습니다.${u!=="0"?` 연도를 모르는 ${u}건은 포함하지 않습니다.`:""}`,cNote:(k,r)=>`${k}개 분야로 나누어 셉니다. 0건인 분야는 아직 모으지 못했습니다.${r?` 분야가 정해지지 않은 ${r}건은 포함하지 않습니다.`:""}`,pNoteS:s=>`그림에 그린 ${s}건 가운데 장소를 아는 기록을 점으로 표시합니다. 나라나 지역으로 나누지 않습니다.`},
es:{tNote:(a,u)=>`${a} registros con año conocido, contados por época. Las épocas no tienen la misma duración.${u!=="0"?` No se incluyen ${u} registros sin año.`:""}`,cNote:(k,r)=>`Contados en ${k} campos. Un campo con 0 aún no se ha recopilado.${r?` No se incluyen ${r} registros sin campo.`:""}`,pNoteS:s=>`De los ${s} registros dibujados en los diagramas, los que tienen lugar conocido aparecen como puntos. El mundo no se divide en países ni regiones.`},
fr:{tNote:(a,u)=>`${a} fiches dont l’année est connue, comptées par époque. Les époques n’ont pas la même durée.${u!=="0"?` ${u} fiches sans année ne sont pas incluses.`:""}`,cNote:(k,r)=>`Comptées en ${k} domaines. Un domaine à 0 n’a pas encore été collecté.${r?` ${r} fiches sans domaine ne sont pas incluses.`:""}`,pNoteS:s=>`Parmi les ${s} fiches dessinées dans les schémas, celles dont le lieu est connu apparaissent en points. Le monde n’est pas découpé en pays ni en régions.`},
pt:{tNote:(a,u)=>`${a} registros com ano conhecido, contados por época. As épocas não têm a mesma duração.${u!=="0"?` ${u} registros sem ano não estão incluídos.`:""}`,cNote:(k,r)=>`Contados em ${k} campos. Um campo com 0 ainda não foi coletado.${r?` ${r} registros sem campo não estão incluídos.`:""}`,pNoteS:s=>`Dos ${s} registros desenhados nos diagramas, os que têm lugar conhecido aparecem como pontos. O mundo não é dividido em países ou regiões.`},
ar:{tNote:(a,u)=>`${a} سجلًا معروف السنة، معدودة حسب الحقبة. الحقب ليست متساوية الطول.${u!=="0"&&u!=="٠"?` لا تشمل ${u} سجلًا بلا سنة.`:""}`,cNote:(k,r)=>`معدودة في ${k} مجالًا. المجال الذي يظهر 0 لم يُجمع بعد.${r?` لا تشمل ${r} سجلًا بلا مجال.`:""}`,pNoteS:s=>`من بين ${s} سجلًا مرسومًا في المخططات، تظهر السجلات المعروفة المكان نقاطًا. لا يُقسَّم العالم إلى بلدان أو مناطق.`}};
Object.keys(SECN).forEach(k=>Object.assign(P[k],SECN[k]));
const MTAP={ja:{massTap:"点をタップすると、その記録が出ます。",massUnk:"年がわからない記録",massFail:"この記録を読み込めませんでした。"},
en:{massTap:"Tap a dot to see its record.",massUnk:"Year unknown",massFail:"This record could not be loaded."},
zh:{massTap:"点击一个点，即可看到那条记录。",massUnk:"年份不明的记录",massFail:"无法载入这条记录。"},
ko:{massTap:"점을 누르면 그 기록이 나옵니다.",massUnk:"연도를 모르는 기록",massFail:"이 기록을 불러오지 못했습니다."},
es:{massTap:"Toca un punto para ver su registro.",massUnk:"Año desconocido",massFail:"No se pudo cargar este registro."},
fr:{massTap:"Touchez un point pour voir sa fiche.",massUnk:"Année inconnue",massFail:"Cette fiche n’a pas pu être chargée."},
pt:{massTap:"Toque num ponto para ver o seu registro.",massUnk:"Ano desconhecido",massFail:"Não foi possível carregar este registro."},
ar:{massTap:"المس نقطة لترى سجلها.",massUnk:"سنة غير معروفة",massFail:"تعذّر تحميل هذا السجل."}};
Object.keys(MTAP).forEach(k=>Object.assign(P[k],MTAP[k]));
const VIZ={
ja:{rainH:"きのう読まれた回数",rainNote:(v,u,a,b)=>`きのう、Wikipedia の「愛」と「平和」の記事は、すべての言語あわせて${v}回読まれました（愛 ${a}回、平和 ${b}回）。1粒が${u}回です。`,quoH:"名言",quoNext:"次の言葉",quoOrig:"原文のみ（訳はまだありません）",quoMT:"機械翻訳",quoNote:n=>`集めた言葉${n}件から、順番に関係なく流しています。原文と、訳があるものは訳を並べています。`,namH:"名前",namNote:n=>`記録に出てくる${n}人の名前です。並びに意味はありません。`,geoNote:n=>`場所がわかる${n}件を、古い順に灯しています。国や地域では区切りません。`},
en:{rainH:"Read yesterday",rainNote:(v,u,a,b)=>`Yesterday the Wikipedia articles on love and peace were read ${v} times across all languages (love ${a}, peace ${b}). Each drop is ${u} reads.`,quoH:"Words",quoNext:"Next",quoOrig:"Original only (no translation yet)",quoMT:"Machine translation",quoNote:n=>`From ${n} collected sayings, in no particular order. The original is shown, with a translation where one exists.`,namH:"Names",namNote:n=>`${n} names of people who appear in the records. The order means nothing.`,geoNote:n=>`${n} records with a known place, lit from oldest to newest. The world is not divided into countries or regions.`},
zh:{rainH:"昨天被阅读的次数",rainNote:(v,u,a,b)=>`昨天，维基百科“爱”与“和平”条目在所有语言中共被阅读${v}次（爱 ${a}次，和平 ${b}次）。每一滴代表${u}次。`,quoH:"名言",quoNext:"下一句",quoOrig:"仅原文（尚无译文）",quoMT:"机器翻译",quoNote:n=>`从收集的${n}句话中不分先后地流出。显示原文，有译文的一并显示。`,namH:"名字",namNote:n=>`记录中出现的${n}个人名。排列没有含义。`,geoNote:n=>`已知地点的${n}条记录，按从古到今的顺序点亮。不按国家或地区划分。`},
ko:{rainH:"어제 읽힌 횟수",rainNote:(v,u,a,b)=>`어제 위키백과의 ‘사랑’과 ‘평화’ 문서는 모든 언어를 합쳐 ${v}회 읽혔습니다(사랑 ${a}회, 평화 ${b}회). 한 방울이 ${u}회입니다.`,quoH:"명언",quoNext:"다음 말",quoOrig:"원문만(아직 번역 없음)",quoMT:"기계 번역",quoNote:n=>`모은 말 ${n}건을 순서와 상관없이 흘려보냅니다. 원문과, 번역이 있는 것은 번역을 함께 보여 줍니다.`,namH:"이름",namNote:n=>`기록에 나오는 ${n}명의 이름입니다. 순서에는 의미가 없습니다.`,geoNote:n=>`장소를 아는 ${n}건을 오래된 순으로 밝힙니다. 나라나 지역으로 나누지 않습니다.`},
es:{rainH:"Leído ayer",rainNote:(v,u,a,b)=>`Ayer los artículos de Wikipedia sobre el amor y la paz se leyeron ${v} veces en todos los idiomas (amor ${a}, paz ${b}). Cada gota son ${u} lecturas.`,quoH:"Palabras",quoNext:"Siguiente",quoOrig:"Solo el original (aún sin traducción)",quoMT:"Traducción automática",quoNote:n=>`De ${n} frases reunidas, sin un orden concreto. Se muestra el original y, si existe, una traducción.`,namH:"Nombres",namNote:n=>`${n} nombres de personas que aparecen en los registros. El orden no significa nada.`,geoNote:n=>`${n} registros con lugar conocido, encendidos del más antiguo al más reciente. El mundo no se divide en países ni regiones.`},
fr:{rainH:"Lu hier",rainNote:(v,u,a,b)=>`Hier, les articles de Wikipédia sur l’amour et la paix ont été lus ${v} fois dans toutes les langues (amour ${a}, paix ${b}). Chaque goutte vaut ${u} lectures.`,quoH:"Paroles",quoNext:"Suivante",quoOrig:"Original seulement (pas encore de traduction)",quoMT:"Traduction automatique",quoNote:n=>`Parmi ${n} paroles rassemblées, sans ordre particulier. L’original est affiché, avec une traduction quand elle existe.`,namH:"Noms",namNote:n=>`${n} noms de personnes présentes dans les fiches. L’ordre ne veut rien dire.`,geoNote:n=>`${n} fiches dont le lieu est connu, allumées de la plus ancienne à la plus récente. Le monde n’est pas découpé en pays ni en régions.`},
pt:{rainH:"Lido ontem",rainNote:(v,u,a,b)=>`Ontem os artigos da Wikipédia sobre o amor e a paz foram lidos ${v} vezes em todas as línguas (amor ${a}, paz ${b}). Cada gota são ${u} leituras.`,quoH:"Palavras",quoNext:"Próxima",quoOrig:"Só o original (ainda sem tradução)",quoMT:"Tradução automática",quoNote:n=>`De ${n} frases reunidas, sem ordem particular. Mostra-se o original e, quando existe, uma tradução.`,namH:"Nomes",namNote:n=>`${n} nomes de pessoas que aparecem nos registros. A ordem não significa nada.`,geoNote:n=>`${n} registros com lugar conhecido, acesos do mais antigo ao mais recente. O mundo não é dividido em países ou regiões.`},
ar:{rainH:"قُرئ أمس",rainNote:(v,u,a,b)=>`قُرئت مقالات ويكيبيديا عن الحب والسلام أمس ${v} مرة بجميع اللغات (الحب ${a}، السلام ${b}). كل قطرة تساوي ${u} قراءة.`,quoH:"أقوال",quoNext:"التالي",quoOrig:"النص الأصلي فقط (لا ترجمة بعد)",quoMT:"ترجمة آلية",quoNote:n=>`من ${n} قولًا مجموعًا، دون ترتيب معيّن. يُعرض النص الأصلي، ومعه ترجمة إن وُجدت.`,namH:"أسماء",namNote:n=>`${n} اسمًا لأشخاص يظهرون في السجلات. لا معنى للترتيب.`,geoNote:n=>`${n} سجلًا معروف المكان، تُضاء من الأقدم إلى الأحدث. لا يُقسَّم العالم إلى بلدان أو مناطق.`}};
Object.keys(VIZ).forEach(k=>Object.assign(P[k],VIZ[k]));
const NTH={ja:{massNth:(i,n)=>`${n}件のうち${i}件目`},en:{massNth:(i,n)=>`No. ${i} of ${n}`},zh:{massNth:(i,n)=>`${n}条中的第${i}条`},ko:{massNth:(i,n)=>`${n}건 중 ${i}번째`},es:{massNth:(i,n)=>`N.º ${i} de ${n}`},fr:{massNth:(i,n)=>`N° ${i} sur ${n}`},pt:{massNth:(i,n)=>`N.º ${i} de ${n}`},ar:{massNth:(i,n)=>`رقم ${i} من ${n}`}};
Object.keys(NTH).forEach(k=>Object.assign(P[k],NTH[k]));
const YTT={ja:{ytl:["本の動画のタイトルに love が入っている","YouTube の検索が示す件数。YouTube 自身の概数です。"],ytp:["本の動画のタイトルに peace が入っている","YouTube の検索が示す件数。YouTube 自身の概数です。"]},
en:{ytl:["videos have love in the title","The count YouTube search reports; YouTube's own approximate figure."],ytp:["videos have peace in the title","The count YouTube search reports; YouTube's own approximate figure."]},
zh:{ytl:["个视频的标题含有 love","YouTube 搜索显示的数量，是 YouTube 自己的概数。"],ytp:["个视频的标题含有 peace","YouTube 搜索显示的数量，是 YouTube 自己的概数。"]},
ko:{ytl:["개의 동영상 제목에 love가 들어 있다","YouTube 검색이 보여 주는 수. YouTube 자체의 대략적인 수치입니다."],ytp:["개의 동영상 제목에 peace가 들어 있다","YouTube 검색이 보여 주는 수. YouTube 자체의 대략적인 수치입니다."]},
es:{ytl:["vídeos llevan love en el título","La cifra que indica la búsqueda de YouTube; es una aproximación de YouTube."],ytp:["vídeos llevan peace en el título","La cifra que indica la búsqueda de YouTube; es una aproximación de YouTube."]},
fr:{ytl:["vidéos ont love dans le titre","Le nombre indiqué par la recherche YouTube ; une estimation de YouTube."],ytp:["vidéos ont peace dans le titre","Le nombre indiqué par la recherche YouTube ; une estimation de YouTube."]},
pt:{ytl:["vídeos têm love no título","O número indicado pela pesquisa do YouTube; uma estimativa do próprio YouTube."],ytp:["vídeos têm peace no título","O número indicado pela pesquisa do YouTube; uma estimativa do próprio YouTube."]},
ar:{ytl:["فيديو يحمل عنوانه كلمة love","العدد الذي يعرضه بحث يوتيوب، وهو تقدير يوتيوب نفسه."],ytp:["فيديو يحمل عنوانه كلمة peace","العدد الذي يعرضه بحث يوتيوب، وهو تقدير يوتيوب نفسه."]}};
Object.keys(YTT).forEach(k=>{if(P[k].tal)Object.assign(P[k].tal,YTT[k])});
// たか 2026-11-30: say only what helps the visitor read the page; no notes about how the site is built or what it chooses not to do.
const PLAIN=(o)=>Object.assign({dustNote:()=>"",netSample:()=>"",netSampleL:()=>"",chrListSample:()=>"",catchHint:""},o);
const TERSE={
ja:PLAIN({massNote:(n,a,b,u)=>`点の1つ1つが1件の記録です。古いもの（${a}）から新しいもの（${b}）へ並んでいます。${u?"薄い点は、年がわからない記録です。":""}`,cntFoot:"数字は、それぞれの出典に書かれた時点のものです。",ftFoot:"伝承や推定による数字には、そう記しています。",talFoot:d=>`${d} 時点。`,quoNote:n=>`集めた言葉は${n}件です。`,netCap:()=>"1つの点が1件の記録です。中心ほど古く、外側ほど新しい記録です。点に触れると中身が見られ、押すと出典へ進めます。",mImg:"流れている画像をタップすると、止まって説明が出ます。",namNote:n=>`記録に出てくる${n}人の名前です。`,mChr:n=>`${n}件を、年の順に並べています。`,tNote:a=>`年がわかる${a}件を、時代ごとに数えています。`,geoNote:n=>`場所がわかる${n}件を、古い順に灯しています。`,cNote:k=>`${k}の分野に分けて数えています。`,pNoteS:()=>"記録のあった場所を点で示しています。",mPlace:"記録のあった場所を点で示しています。"}),
en:PLAIN({massNote:(n,a,b,u)=>`Each dot is one record, from the oldest (${a}) to the newest (${b}).${u?" Pale dots are records without a known year.":""}`,cntFoot:"Each figure is as of the date given by its source.",ftFoot:"Figures that rest on tradition or estimates are marked as such.",talFoot:d=>`As of ${d}.`,quoNote:n=>`${n} sayings collected.`,netCap:()=>"Each point is one record. The oldest sit at the centre, the newest at the edge. Hover a point to see what it is; select it to open the source.",mImg:"Tap a drifting image to stop it and read about it.",namNote:n=>`${n} names of people who appear in the records.`,mChr:n=>`${n} records in order of year.`,tNote:a=>`${a} records with a known year, counted by period.`,geoNote:n=>`${n} records with a known place, lit from oldest to newest.`,cNote:k=>`Counted in ${k} fields.`,pNoteS:()=>"Points mark where records took place.",mPlace:"Points mark where records took place."}),
zh:PLAIN({massNote:(n,a,b,u)=>`每个点是一条记录，从最早（${a}）排到最新（${b}）。${u?"浅色的点是年份不明的记录。":""}`,cntFoot:"数字均为各出处所载时点的数据。",ftFoot:"基于传说或推估的数字已注明。",talFoot:d=>`截至 ${d}。`,quoNote:n=>`已收集${n}句话。`,netCap:()=>"每个点是一条记录。越靠中心越早，越靠外侧越新。指向点可看内容，点击可打开出处。",mImg:"点击漂过的图片，它会停下并显示说明。",namNote:n=>`记录中出现的${n}个人名。`,mChr:n=>`${n}条记录按年份排列。`,tNote:a=>`已知年份的${a}条记录，按时代计数。`,geoNote:n=>`已知地点的${n}条记录，按从古到今的顺序点亮。`,cNote:k=>`分为${k}个领域计数。`,pNoteS:()=>"点表示记录所在的地点。",mPlace:"点表示记录所在的地点。"}),
ko:PLAIN({massNote:(n,a,b,u)=>`점 하나가 기록 1건입니다. 가장 오래된 것(${a})부터 가장 새로운 것(${b})까지 늘어서 있습니다.${u?" 옅은 점은 연도를 모르는 기록입니다.":""}`,cntFoot:"숫자는 각 출처에 적힌 시점의 것입니다.",ftFoot:"전승이나 추정에 따른 숫자에는 그렇게 표시했습니다.",talFoot:d=>`${d} 기준.`,quoNote:n=>`모은 말은 ${n}건입니다.`,netCap:()=>"점 하나가 기록 1건입니다. 중심일수록 오래되고 바깥일수록 새로운 기록입니다. 점에 올리면 내용을 볼 수 있고, 누르면 출처로 갑니다.",mImg:"떠가는 이미지를 누르면 멈추고 설명이 나옵니다.",namNote:n=>`기록에 나오는 ${n}명의 이름입니다.`,mChr:n=>`${n}건을 연도순으로 늘어놓았습니다.`,tNote:a=>`연도를 아는 ${a}건을 시대별로 셉니다.`,geoNote:n=>`장소를 아는 ${n}건을 오래된 순으로 밝힙니다.`,cNote:k=>`${k}개 분야로 나누어 셉니다.`,pNoteS:()=>"기록이 있었던 장소를 점으로 보여 줍니다.",mPlace:"기록이 있었던 장소를 점으로 보여 줍니다."}),
es:PLAIN({massNote:(n,a,b,u)=>`Cada punto es un registro, del más antiguo (${a}) al más reciente (${b}).${u?" Los puntos claros son registros sin año conocido.":""}`,cntFoot:"Cada cifra corresponde a la fecha que indica su fuente.",ftFoot:"Las cifras basadas en tradiciones o estimaciones se señalan como tales.",talFoot:d=>`A ${d}.`,quoNote:n=>`${n} frases reunidas.`,netCap:()=>"Cada punto es un registro. Los más antiguos están en el centro y los más recientes en el borde. Pasa sobre un punto para ver qué es; selecciónalo para abrir la fuente.",mImg:"Toca una imagen en movimiento para detenerla y leer sobre ella.",namNote:n=>`${n} nombres de personas que aparecen en los registros.`,mChr:n=>`${n} registros por orden de año.`,tNote:a=>`${a} registros con año conocido, contados por época.`,geoNote:n=>`${n} registros con lugar conocido, encendidos del más antiguo al más reciente.`,cNote:k=>`Contados en ${k} campos.`,pNoteS:()=>"Los puntos marcan dónde ocurrieron los registros.",mPlace:"Los puntos marcan dónde ocurrieron los registros."}),
fr:PLAIN({massNote:(n,a,b,u)=>`Chaque point est une fiche, de la plus ancienne (${a}) à la plus récente (${b}).${u?" Les points pâles sont des fiches sans année connue.":""}`,cntFoot:"Chaque chiffre vaut à la date indiquée par sa source.",ftFoot:"Les chiffres fondés sur la tradition ou une estimation sont signalés.",talFoot:d=>`Au ${d}.`,quoNote:n=>`${n} paroles rassemblées.`,netCap:()=>"Chaque point est une fiche. Les plus anciennes au centre, les plus récentes au bord. Survolez un point pour le découvrir ; touchez-le pour ouvrir la source.",mImg:"Touchez une image qui passe pour l’arrêter et lire sa description.",namNote:n=>`${n} noms de personnes présentes dans les fiches.`,mChr:n=>`${n} fiches par ordre d’année.`,tNote:a=>`${a} fiches dont l’année est connue, comptées par époque.`,geoNote:n=>`${n} fiches dont le lieu est connu, allumées de la plus ancienne à la plus récente.`,cNote:k=>`Comptées en ${k} domaines.`,pNoteS:()=>"Les points marquent les lieux des fiches.",mPlace:"Les points marquent les lieux des fiches."}),
pt:PLAIN({massNote:(n,a,b,u)=>`Cada ponto é um registro, do mais antigo (${a}) ao mais recente (${b}).${u?" Os pontos claros são registros sem ano conhecido.":""}`,cntFoot:"Cada número vale para a data indicada pela sua fonte.",ftFoot:"Números baseados em tradição ou estimativa estão assinalados.",talFoot:d=>`Em ${d}.`,quoNote:n=>`${n} frases reunidas.`,netCap:()=>"Cada ponto é um registro. Os mais antigos ficam no centro e os mais recentes na borda. Passe sobre um ponto para ver o que é; toque para abrir a fonte.",mImg:"Toque numa imagem em movimento para pará-la e ler sobre ela.",namNote:n=>`${n} nomes de pessoas que aparecem nos registros.`,mChr:n=>`${n} registros por ordem de ano.`,tNote:a=>`${a} registros com ano conhecido, contados por época.`,geoNote:n=>`${n} registros com lugar conhecido, acesos do mais antigo ao mais recente.`,cNote:k=>`Contados em ${k} campos.`,pNoteS:()=>"Os pontos marcam onde os registros aconteceram.",mPlace:"Os pontos marcam onde os registros aconteceram."}),
ar:PLAIN({massNote:(n,a,b,u)=>`كل نقطة سجل واحد، من الأقدم (${a}) إلى الأحدث (${b}).${u?" النقاط الباهتة سجلات بلا سنة معروفة.":""}`,cntFoot:"كل رقم بحسب التاريخ الذي يذكره مصدره.",ftFoot:"الأرقام القائمة على رواية متوارثة أو تقدير مشار إليها.",talFoot:d=>`حتى ${d}.`,quoNote:n=>`${n} قولًا مجموعًا.`,netCap:()=>"كل نقطة سجل واحد. الأقدم في المركز والأحدث عند الحافة. مرّر فوق نقطة لترى ما هي، واخترها لفتح المصدر.",mImg:"المس صورة عابرة لإيقافها وقراءة وصفها.",namNote:n=>`${n} اسمًا لأشخاص يظهرون في السجلات.`,mChr:n=>`${n} سجلًا مرتبة حسب السنة.`,tNote:a=>`${a} سجلًا معروف السنة، معدودة حسب الحقبة.`,geoNote:n=>`${n} سجلًا معروف المكان، تُضاء من الأقدم إلى الأحدث.`,cNote:k=>`معدودة في ${k} مجالًا.`,pNoteS:()=>"تشير النقاط إلى أماكن السجلات.",mPlace:"تشير النقاط إلى أماكن السجلات."})};
Object.keys(TERSE).forEach(k=>Object.assign(P[k],TERSE[k]));
const YTD={ja:{ytl:"本の動画が、きのう YouTube に投稿され、タイトルに love が入っていた",ytp:"本の動画が、きのう YouTube に投稿され、タイトルに peace が入っていた"},
en:{ytl:"videos posted to YouTube yesterday had love in the title",ytp:"videos posted to YouTube yesterday had peace in the title"},
zh:{ytl:"个昨天上传到 YouTube 的视频标题含有 love",ytp:"个昨天上传到 YouTube 的视频标题含有 peace"},
ko:{ytl:"개의 어제 YouTube에 올라온 동영상 제목에 love가 들어 있었다",ytp:"개의 어제 YouTube에 올라온 동영상 제목에 peace가 들어 있었다"},
es:{ytl:"vídeos subidos ayer a YouTube llevaban love en el título",ytp:"vídeos subidos ayer a YouTube llevaban peace en el título"},
fr:{ytl:"vidéos publiées hier sur YouTube avaient love dans le titre",ytp:"vidéos publiées hier sur YouTube avaient peace dans le titre"},
pt:{ytl:"vídeos publicados ontem no YouTube tinham love no título",ytp:"vídeos publicados ontem no YouTube tinham peace no título"},
ar:{ytl:"فيديو نُشر أمس على يوتيوب يحمل عنوانه كلمة love",ytp:"فيديو نُشر أمس على يوتيوب يحمل عنوانه كلمة peace"}};
Object.keys(YTD).forEach(k=>{if(P[k].tal){for(const x of ["ytl","ytp"])if(P[k].tal[x])P[k].tal[x]=[YTD[k][x],P[k].tal[x][1]]}});
// たか 2026-11-30: what the site collects is called 痕跡 / artifacts, never 記録 / records, in every language.
(()=>{const R={ja:[[/記録/g,"痕跡"]],en:[[/\bRecords\b/g,"Artifacts"],[/\brecords\b/g,"artifacts"],[/\bRecord\b/g,"Artifact"],[/\brecord\b/g,"artifact"]],zh:[[/记录/g,"痕迹"]],ko:[[/기록/g,"흔적"]],
 es:[[/\bregistros\b/g,"rastros"],[/\bregistro\b/g,"rastro"],[/\bRegistros\b/g,"Rastros"],[/\bRegistro\b/g,"Rastro"]],fr:[[/\bfiches\b/g,"traces"],[/\bfiche\b/g,"trace"],[/\bFiches\b/g,"Traces"],[/\bFiche\b/g,"Trace"],[/\bentrées\b/g,"traces"]],
 pt:[[/\bregistros\b/g,"vestígios"],[/\bregistro\b/g,"vestígio"],[/\bRegistros\b/g,"Vestígios"],[/\bRegistro\b/g,"Vestígio"]],ar:[[/سجلات/g,"آثار"],[/سجلًا/g,"أثرًا"],[/السجل/g,"الأثر"],[/سجل/g,"أثر"]]};
 const fx=(rs,v)=>typeof v==="string"?rs.reduce((s,[a,b])=>s.replace(a,b),v):typeof v==="function"?(...a)=>fx(rs,v(...a)):Array.isArray(v)?v.map(x=>fx(rs,x)):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).map(([k,x])=>[k,fx(rs,x)])):v;
 window.TRACEFIX=(lang,obj)=>R[lang]?fx(R[lang],obj):obj;
 Object.keys(R).forEach(l=>{if(P[l])P[l]=fx(R[l],P[l])})})();
// たか 2026-11-30 wording pass
const W2={ja:{colNote:d=>`${d} 時点。毎日収集しています。`,massNote:()=>"点の1つ1つが1件の痕跡です。",massTap:"",talH:"痕跡の数",mImg:"",netCap:()=>"",ftFoot:"伝承や推定による数字は出典による。",namNote:n=>`痕跡に記された${n}人の名前。`},
en:{colNote:d=>`As of ${d}. Collected every day.`,massNote:()=>"Each dot is one artifact.",massTap:"",talH:"Artifact counts",mImg:"",netCap:()=>"",ftFoot:"Figures based on tradition or estimates are as given by their sources.",namNote:n=>`${n} names recorded in the artifacts.`},
zh:{colNote:d=>`截至${d}。每天收集。`,massNote:()=>"每个点是一件痕迹。",massTap:"",talH:"痕迹的数量",mImg:"",netCap:()=>"",ftFoot:"基于传说或推估的数字依据出处。",namNote:n=>`痕迹中记载的${n}个名字。`},
ko:{colNote:d=>`${d} 기준. 매일 수집하고 있습니다.`,massNote:()=>"점 하나가 흔적 1건입니다.",massTap:"",talH:"흔적의 수",mImg:"",netCap:()=>"",ftFoot:"전승이나 추정에 의한 숫자는 출처에 따릅니다.",namNote:n=>`흔적에 적힌 ${n}명의 이름.`},
es:{colNote:d=>`A ${d}. Se recopila cada día.`,massNote:()=>"Cada punto es un rastro.",massTap:"",talH:"Recuento de rastros",mImg:"",netCap:()=>"",ftFoot:"Las cifras basadas en tradiciones o estimaciones son las de sus fuentes.",namNote:n=>`${n} nombres escritos en los rastros.`},
fr:{colNote:d=>`Au ${d}. Collecte quotidienne.`,massNote:()=>"Chaque point est une trace.",massTap:"",talH:"Nombre de traces",mImg:"",netCap:()=>"",ftFoot:"Les chiffres fondés sur la tradition ou une estimation sont ceux des sources.",namNote:n=>`${n} noms inscrits dans les traces.`},
pt:{colNote:d=>`Em ${d}. Recolhido todos os dias.`,massNote:()=>"Cada ponto é um vestígio.",massTap:"",talH:"Contagem de vestígios",mImg:"",netCap:()=>"",ftFoot:"Números baseados em tradição ou estimativa seguem as fontes.",namNote:n=>`${n} nomes registrados nos vestígios.`},
ar:{colNote:d=>`حتى ${d}. نجمعها كل يوم.`,massNote:()=>"كل نقطة أثر واحد.",massTap:"",talH:"عدد الآثار",mImg:"",netCap:()=>"",ftFoot:"الأرقام القائمة على رواية متوارثة أو تقدير مأخوذة من مصادرها.",namNote:n=>`${n} اسمًا مذكورًا في الآثار.`}};
Object.keys(W2).forEach(k=>Object.assign(P[k],W2[k],{note:"",foot:"LOVE & PEACE PORTAL"}));
const YTA={ja:["約","YouTube の検索が示す推定値で、取るたびに変わります。上2桁に丸めています。"],en:["about","An estimate from YouTube search that changes each time it is taken, rounded to two significant digits."],zh:["约","YouTube 搜索给出的估计值，每次获取都会变化，取前两位有效数字。"],ko:["약","YouTube 검색이 보여 주는 추정치로, 가져올 때마다 달라집니다. 앞 두 자리로 반올림했습니다."],es:["unos","Estimación de la búsqueda de YouTube que cambia cada vez; redondeada a dos cifras."],fr:["environ","Estimation de la recherche YouTube, qui change à chaque relevé ; arrondie à deux chiffres."],pt:["cerca de","Estimativa da pesquisa do YouTube, que muda a cada leitura; arredondada a dois algarismos."],ar:["نحو","تقدير من بحث يوتيوب يتغيّر في كل مرة، مقرَّب إلى رقمين."]};
Object.keys(YTA).forEach(k=>{P[k].approx=YTA[k][0];if(P[k].tal)for(const x of ["ytl","ytp"])if(P[k].tal[x])P[k].tal[x]=[P[k].tal[x][0],YTA[k][1]]});
const SBR={ja:"比べない。",en:"does not compare them.",zh:"也不加以比较。",ko:"비교하지 않는다.",es:"ni los compara.",fr:"ne les compare pas.",pt:"nem os compara.",ar:"ولا تقارن بينها."};
Object.keys(SBR).forEach(k=>{const s=P[k].stance,m=SBR[k],i=s?s.indexOf(m):-1;if(i>=0)P[k].stance=s.slice(0,i+m.length)+"\n"+s.slice(i+m.length).trim()});
// Chronology v2 (overview band + walk down the ages)
const CHR2={
ja:{chrHint2:"上の帯は全期間で、今に近い年ほど幅が広い。押すか、なぞると、下の年表がその時代へ動く。下の年表はスクロールで時代を下る。点はひとつずつ痕跡で、押すとその痕跡が出る。",chrStep:(s,f)=>`${f}年ごと`,chrEnd:u=>`ここが今。年がわからない痕跡が、ほかに${u}件ある。`,chrEnd0:"ここが今。"},
en:{chrHint2:"The band above covers every era and widens toward the present. Press or drag on it to move the chronology below to that era. Scroll the chronology to walk down the ages. Each dot is one artifact; press it to see it.",chrStep:(s,f)=>s===1?"every year":`every ${f} years`,chrEnd:u=>`This is now. Another ${u} artifacts have no known year.`,chrEnd0:"This is now."},
zh:{chrHint2:"上方条带涵盖全部时期，越接近现在越宽。点按或拖动，下方年表会移到那个时代。滚动下方年表，便沿着时代而下。每个点是一条痕迹，点按即可看到。",chrStep:(s,f)=>`每${f}年`,chrEnd:u=>`这里是现在。另有${u}条痕迹年份不明。`,chrEnd0:"这里是现在。"},
ko:{chrHint2:"위의 띠는 전체 기간이며, 현재에 가까울수록 넓습니다. 누르거나 끌면 아래 연표가 그 시대로 움직입니다. 아래 연표를 스크롤하면 시대를 따라 내려갑니다. 점 하나가 흔적 하나이며, 누르면 그 흔적이 나옵니다.",chrStep:(s,f)=>`${f}년 단위`,chrEnd:u=>`여기가 지금. 연도를 모르는 흔적이 ${u}건 더 있습니다.`,chrEnd0:"여기가 지금."},
es:{chrHint2:"La franja de arriba abarca todas las épocas y se ensancha hacia el presente. Púlsala o arrastra sobre ella para llevar la cronología de abajo a esa época. Desplaza la cronología para bajar por las épocas. Cada punto es un rastro; púlsalo para verlo.",chrStep:(s,f)=>s===1?"cada año":`cada ${f} años`,chrEnd:u=>`Aquí es ahora. Hay otros ${u} rastros sin año conocido.`,chrEnd0:"Aquí es ahora."},
fr:{chrHint2:"La bande du haut couvre toutes les époques et s'élargit vers le présent. Touchez-la ou faites-y glisser le doigt pour amener la chronologie du dessous à cette époque. Faites défiler la chronologie pour descendre les époques. Chaque point est une trace ; touchez-le pour la voir.",chrStep:(s,f)=>s===1?"chaque année":`tous les ${f} ans`,chrEnd:u=>`Ici, c'est maintenant. ${u} autres traces n'ont pas d'année connue.`,chrEnd0:"Ici, c'est maintenant."},
pt:{chrHint2:"A faixa de cima abrange todas as épocas e fica mais larga perto do presente. Toque ou arraste nela para levar a cronologia de baixo a essa época. Role a cronologia para descer pelas épocas. Cada ponto é um vestígio; toque para vê-lo.",chrStep:(s,f)=>s===1?"cada ano":`a cada ${f} anos`,chrEnd:u=>`Aqui é agora. Há outros ${u} vestígios sem ano conhecido.`,chrEnd0:"Aqui é agora."},
ar:{chrHint2:"الشريط في الأعلى يغطي كل العصور، ويتسع كلما اقترب من الحاضر. اضغط عليه أو اسحب لينتقل التسلسل الزمني أدناه إلى ذلك العصر. مرّر التسلسل الزمني لتنزل عبر العصور. كل نقطة أثر واحد؛ اضغط عليها لتراه.",chrStep:(s,f)=>s===1?"كل سنة":`كل ${f} سنة`,chrEnd:u=>`هنا الآن. وهناك ${u} أثرًا آخر بلا سنة معروفة.`,chrEnd0:"هنا الآن."}};
Object.keys(CHR2).forEach(k=>Object.assign(P[k],CHR2[k]));
window.POL2={ja:{0:"愛と平和を望み、考え、実践してきた人々の営みを中心に置きます。内容の是非や善し悪しは問いません。",3:"「愛と平和への関心」と言う共通項を持つ限り、論文も音楽も映画も市民活動も垣根なく扱います。"},
en:{0:"At the centre are the ways people have wished for, thought about and practised love and peace. Whether they were right or good is not judged.",3:"As long as they share an interest in love and peace, papers, music, film and civic action are all included, with no walls between them."},
zh:{0:"以人们渴望、思考并实践爱与和平的种种努力为中心。不问其内容的是非与好坏。",3:"只要具有“对爱与和平的关注”这一共同点，论文、音乐、电影和市民活动都不分界限地收录。"},
ko:{0:"사랑과 평화를 바라고, 생각하고, 실천해 온 사람들의 활동을 중심에 둡니다. 내용의 옳고 그름이나 좋고 나쁨은 묻지 않습니다.",3:"‘사랑과 평화에 대한 관심’이라는 공통점을 지니는 한, 논문도 음악도 영화도 시민 활동도 경계 없이 다룹니다."},
es:{0:"En el centro está lo que la gente ha hecho para desear, pensar y practicar el amor y la paz. No se juzga si estuvo bien o mal.",3:"Mientras compartan el interés por el amor y la paz, artículos, música, cine y acción ciudadana se tratan sin barreras entre ellos."},
fr:{0:"Au centre, ce que les gens ont fait pour souhaiter, penser et pratiquer l’amour et la paix. On ne juge pas si c’était juste ou bon.",3:"Dès lors qu’ils partagent un intérêt pour l’amour et la paix, articles, musique, cinéma et action citoyenne sont traités sans cloisons."},
pt:{0:"No centro está o que as pessoas fizeram para desejar, pensar e praticar o amor e a paz. Não se julga se foi certo ou bom.",3:"Desde que partilhem o interesse pelo amor e pela paz, artigos, música, cinema e ação cívica são tratados sem barreiras."},
ar:{0:"في المركز ما فعله الناس ليتمنّوا الحب والسلام ويفكروا فيهما ويمارسوهما. لا يُحكم على صواب المضمون أو خطئه.",3:"ما دامت تشترك في «الاهتمام بالحب والسلام»، تُعامل الأبحاث والموسيقى والأفلام والعمل المدني دون حواجز بينها."}};
const PV1={ja:["回、「愛」と「平和」の Wikipedia 記事が前日に読まれた","全言語版の合計。人による閲覧だけ。"],en:["reads of the Wikipedia articles on love and peace yesterday","All language editions combined. Human readers only."],zh:["次，“爱”与“和平”的维基百科条目在前一天被阅读","所有语言版本合计，仅限人工阅读。"],ko:["회, '사랑'과 '평화' 위키백과 문서가 전날 읽혔다","모든 언어판 합계. 사람의 열람만."],es:["lecturas ayer de los artículos de Wikipedia sobre el amor y la paz","Todas las ediciones. Solo lectores humanos."],fr:["lectures hier des articles Wikipédia sur l'amour et la paix","Toutes éditions confondues. Lecteurs humains seulement."],pt:["leituras ontem dos artigos da Wikipédia sobre o amor e a paz","Todas as edições. Apenas leitores humanos."],ar:["قراءة أمس لمقالات ويكيبيديا عن الحب والسلام","مجموع كل الطبعات. القراء البشر فقط."]};
Object.keys(PV1).forEach(k=>{if(P[k].tal)P[k].tal.pv=PV1[k];else P[k].tal={pv:PV1[k]}});
// 2026-12-01 たか「意味が曖昧」: one day's uploads, with the day boundary stated in the note.
const YT1={ja:"前日の1日に YouTube へ投稿された動画のうち、タイトルに love または peace を含むものの本数",en:"videos uploaded to YouTube in a single day (yesterday) with love or peace in the title",zh:"前一天上传到 YouTube 的视频中，标题含有 love 或 peace 的数量",ko:"전날 하루 동안 YouTube에 올라온 동영상 가운데 제목에 love 또는 peace가 들어간 수",es:"vídeos subidos a YouTube en un solo día (ayer) con love o peace en el título",fr:"vidéos mises en ligne sur YouTube en une seule journée (hier) avec love ou peace dans le titre",pt:"vídeos publicados no YouTube num só dia (ontem) com love ou peace no título",ar:"مقطعًا نُشر على يوتيوب في يوم واحد (أمس) وفي عنوانه love أو peace"};
const YT1S={ja:"1日は世界標準時（UTC）で区切っています。",en:" The day runs midnight to midnight UTC.",zh:"一天按协调世界时（UTC）划分。",ko:" 하루는 협정 세계시(UTC) 기준입니다.",es:" El día va de medianoche a medianoche UTC.",fr:" La journée va de minuit à minuit UTC.",pt:" O dia vai da meia-noite à meia-noite UTC.",ar:" يُحسب اليوم من منتصف الليل إلى منتصف الليل بتوقيت UTC."};
Object.keys(YT1).forEach(k=>{if(!P[k].tal)P[k].tal={};P[k].tal.yt=[YT1[k],YTA[k][1]+(YT1S[k]||"")]});

// Now (2026-11-30): the day's count and every headline behind it.
const NOW3={
ja:{nowL:"本の記事が、この24時間に世界のニュースで平和や愛にふれた",nowS:(p,l)=>`平和 ${p}本・愛 ${l}本。`,nowFoot:d=>`${d}までの24時間に、GDELT が世界の約65言語のニュースから見つけた記事の見出しです。元の言葉のまま、見つかった順に流れています。`,nowRead:"記事を開く"},
en:{nowL:"news articles touched on peace or love in the last 24 hours",nowS:(p,l)=>`Peace ${p} · Love ${l}.`,nowFoot:d=>`Headlines of the articles GDELT found in world news, in about 65 languages, in the 24 hours to ${d}. They run in their original language, in the order they were found.`,nowRead:"Open article"},
zh:{nowL:"篇新闻报道在过去24小时提及和平或爱",nowS:(p,l)=>`和平 ${p}篇 · 爱 ${l}篇。`,nowFoot:d=>`截至${d}的24小时内，GDELT 在全球约65种语言的新闻中找到的报道标题。保留原文，按找到的顺序流动。`,nowRead:"打开报道"},
ko:{nowL:"건의 기사가 지난 24시간 세계 뉴스에서 평화나 사랑을 다뤘다",nowS:(p,l)=>`평화 ${p}건 · 사랑 ${l}건.`,nowFoot:d=>`${d}까지 24시간 동안 GDELT가 세계 약 65개 언어의 뉴스에서 찾은 기사 제목입니다. 원어 그대로, 찾은 순서대로 흐릅니다.`,nowRead:"기사 열기"},
es:{nowL:"noticias mencionaron la paz o el amor en las últimas 24 horas",nowS:(p,l)=>`Paz ${p} · Amor ${l}.`,nowFoot:d=>`Titulares de los artículos que GDELT encontró en las noticias del mundo, en unos 65 idiomas, en las 24 horas hasta ${d}. Pasan en su idioma original, en el orden en que se encontraron.`,nowRead:"Abrir el artículo"},
fr:{nowL:"articles ont évoqué la paix ou l'amour ces dernières 24 heures",nowS:(p,l)=>`Paix ${p} · Amour ${l}.`,nowFoot:d=>`Titres des articles trouvés par GDELT dans l'actualité mondiale, en quelque 65 langues, durant les 24 heures précédant ${d}. Ils défilent dans leur langue d'origine, dans l'ordre où ils ont été trouvés.`,nowRead:"Ouvrir l'article"},
pt:{nowL:"notícias mencionaram a paz ou o amor nas últimas 24 horas",nowS:(p,l)=>`Paz ${p} · Amor ${l}.`,nowFoot:d=>`Títulos dos artigos que o GDELT encontrou nas notícias do mundo, em cerca de 65 idiomas, nas 24 horas até ${d}. Passam no idioma original, na ordem em que foram encontrados.`,nowRead:"Abrir o artigo"},
ar:{nowL:"مقالًا إخباريًا تناول السلام أو الحب في آخر 24 ساعة",nowS:(p,l)=>`السلام ${p} · الحب ${l}.`,nowFoot:d=>`عناوين المقالات التي وجدها GDELT في أخبار العالم بنحو 65 لغة خلال الساعات الأربع والعشرين حتى ${d}. تمر بلغتها الأصلية وبالترتيب الذي وُجدت به.`,nowRead:"فتح المقال"}};
Object.keys(NOW3).forEach(k=>Object.assign(P[k],NOW3[k]));
// たどる: one field of every record (fields × time), the path, the web of records met, the list.
const TRACE={
ja:{mExp:"",tfLegend:"点1つが痕跡1件。帯は分野、横は時間で、幅は件数に比例。",tfUnknown:"年不明",tfNoField:"分野なし",tfNamed:"名前を読み込んだ痕跡",tfWalked:"たどった痕跡",tfMet:"出会った痕跡",tfOpen:"押すと開く",tfHere:"この分野と時代を並べる",tfRand:"無作為に5件",tfAll:"すべての分野",
 tfKind:{same_creator:"同じ作者",same_award:"同じ賞",same_place:"同じ場所",location:"所在地",part_of:"一部をなす",same_event:"同じ出来事"}},
en:{mExp:"",tfLegend:"One dot is one artifact. Bands are fields; across is time, with width in proportion to the count.",tfUnknown:"Year unknown",tfNoField:"No field",tfNamed:"Artifacts loaded by name",tfWalked:"Artifacts visited",tfMet:"Artifacts met",tfOpen:"Click to open",tfHere:"List this field and period",tfRand:"5 at random",tfAll:"All fields",
 tfKind:{same_creator:"Same creator",same_award:"Same award",same_place:"Same place",location:"Location",part_of:"Part of",same_event:"Same event"}},
zh:{mExp:"",tfLegend:"一个点是一条痕迹。横带是领域，横向是时间，宽度与条数成正比。",tfUnknown:"年份不明",tfNoField:"无领域",tfNamed:"已载入名称的痕迹",tfWalked:"走过的痕迹",tfMet:"遇到的痕迹",tfOpen:"点击打开",tfHere:"列出这个领域和时代",tfRand:"随机5条",tfAll:"所有领域",
 tfKind:{same_creator:"同一作者",same_award:"同一奖项",same_place:"同一地点",location:"所在地",part_of:"组成部分",same_event:"同一事件"}},
ko:{mExp:"",tfLegend:"점 하나가 흔적 한 건. 띠는 분야, 가로는 시간이며 폭은 건수에 비례한다.",tfUnknown:"연도 미상",tfNoField:"분야 없음",tfNamed:"이름을 불러온 흔적",tfWalked:"따라간 흔적",tfMet:"만난 흔적",tfOpen:"누르면 열린다",tfHere:"이 분야와 시대를 나열",tfRand:"무작위로 5건",tfAll:"모든 분야",
 tfKind:{same_creator:"같은 작가",same_award:"같은 상",same_place:"같은 장소",location:"소재지",part_of:"일부",same_event:"같은 사건"}},
es:{mExp:"",tfLegend:"Cada punto es una huella. Las bandas son campos; de izquierda a derecha, el tiempo, con anchura proporcional al número.",tfUnknown:"Año desconocido",tfNoField:"Sin campo",tfNamed:"Huellas con nombre cargado",tfWalked:"Huellas recorridas",tfMet:"Huellas encontradas",tfOpen:"Pulsa para abrir",tfHere:"Listar este campo y periodo",tfRand:"5 al azar",tfAll:"Todos los campos",
 tfKind:{same_creator:"Mismo autor",same_award:"Mismo premio",same_place:"Mismo lugar",location:"Ubicación",part_of:"Parte de",same_event:"Mismo acontecimiento"}},
fr:{mExp:"",tfLegend:"Un point, une trace. Les bandes sont les domaines ; de gauche à droite, le temps, la largeur suit le nombre.",tfUnknown:"Année inconnue",tfNoField:"Sans domaine",tfNamed:"Traces dont le nom est chargé",tfWalked:"Traces parcourues",tfMet:"Traces rencontrées",tfOpen:"Cliquer pour ouvrir",tfHere:"Lister ce domaine et cette période",tfRand:"5 au hasard",tfAll:"Tous les domaines",
 tfKind:{same_creator:"Même auteur",same_award:"Même prix",same_place:"Même lieu",location:"Emplacement",part_of:"Partie de",same_event:"Même événement"}},
pt:{mExp:"",tfLegend:"Cada ponto é um vestígio. As faixas são campos; da esquerda para a direita, o tempo, com largura proporcional ao número.",tfUnknown:"Ano desconhecido",tfNoField:"Sem campo",tfNamed:"Vestígios com nome carregado",tfWalked:"Vestígios percorridos",tfMet:"Vestígios encontrados",tfOpen:"Clique para abrir",tfHere:"Listar este campo e período",tfRand:"5 ao acaso",tfAll:"Todos os campos",
 tfKind:{same_creator:"Mesmo autor",same_award:"Mesmo prêmio",same_place:"Mesmo lugar",location:"Localização",part_of:"Parte de",same_event:"Mesmo acontecimento"}},
ar:{mExp:"",tfLegend:"كل نقطة أثر واحد. الأشرطة مجالات، والمحور الأفقي هو الزمن، وعرضه بحسب العدد.",tfUnknown:"سنة غير معروفة",tfNoField:"بلا مجال",tfNamed:"آثار حُمّلت أسماؤها",tfWalked:"آثار تتبّعتها",tfMet:"آثار صادفتها",tfOpen:"اضغط للفتح",tfHere:"اعرض هذا المجال وهذه الفترة",tfRand:"5 عشوائيًا",tfAll:"كل المجالات",
 tfKind:{same_creator:"المؤلف نفسه",same_award:"الجائزة نفسها",same_place:"المكان نفسه",location:"الموقع",part_of:"جزء من",same_event:"الحدث نفسه"}}};
Object.keys(TRACE).forEach(k=>Object.assign(P[k],TRACE[k]));
// Dictionary order of the full list: sort buttons, writing systems, pages of one heading.
const LISTDICT={
 ja:{tfSortYear:"年の順",tfSortName:"名前の順",tfPages:k=>`${k}ページ`,tfScr:{latin:"ラテン文字",kana:"かな",han:"漢字",hangul:"ハングル",cyrillic:"キリル文字",greek:"ギリシャ文字",arabic:"アラビア文字",hebrew:"ヘブライ文字",devanagari:"デーヴァナーガリー",thai:"タイ文字",other:"その他の文字",num:"数字・記号"}},
 en:{tfSortYear:"By year",tfSortName:"By name",tfPages:k=>`${k} page${k==="1"?"":"s"}`,tfScr:{latin:"Latin",kana:"Kana",han:"Han (kanji)",hangul:"Hangul",cyrillic:"Cyrillic",greek:"Greek",arabic:"Arabic",hebrew:"Hebrew",devanagari:"Devanagari",thai:"Thai",other:"Other scripts",num:"Digits & symbols"}},
 zh:{tfSortYear:"按年份",tfSortName:"按名称",tfPages:k=>`${k}页`,tfScr:{latin:"拉丁字母",kana:"假名",han:"汉字",hangul:"韩文",cyrillic:"西里尔字母",greek:"希腊字母",arabic:"阿拉伯字母",hebrew:"希伯来字母",devanagari:"天城文",thai:"泰文",other:"其他文字",num:"数字与符号"}},
 ko:{tfSortYear:"연도순",tfSortName:"이름순",tfPages:k=>`${k}페이지`,tfScr:{latin:"라틴 문자",kana:"가나",han:"한자",hangul:"한글",cyrillic:"키릴 문자",greek:"그리스 문자",arabic:"아랍 문자",hebrew:"히브리 문자",devanagari:"데바나가리",thai:"타이 문자",other:"기타 문자",num:"숫자·기호"}},
 es:{tfSortYear:"Por año",tfSortName:"Por nombre",tfPages:k=>`${k} página${k==="1"?"":"s"}`,tfScr:{latin:"Latino",kana:"Kana",han:"Han (kanji)",hangul:"Hangul",cyrillic:"Cirílico",greek:"Griego",arabic:"Árabe",hebrew:"Hebreo",devanagari:"Devanagari",thai:"Tailandés",other:"Otras escrituras",num:"Números y símbolos"}},
 fr:{tfSortYear:"Par année",tfSortName:"Par nom",tfPages:k=>`${k} page${k==="1"?"":"s"}`,tfScr:{latin:"Latin",kana:"Kana",han:"Han (kanji)",hangul:"Hangeul",cyrillic:"Cyrillique",greek:"Grec",arabic:"Arabe",hebrew:"Hébreu",devanagari:"Dévanagari",thai:"Thaï",other:"Autres écritures",num:"Chiffres et symboles"}},
 pt:{tfSortYear:"Por ano",tfSortName:"Por nome",tfPages:k=>`${k} página${k==="1"?"":"s"}`,tfScr:{latin:"Latino",kana:"Kana",han:"Han (kanji)",hangul:"Hangul",cyrillic:"Cirílico",greek:"Grego",arabic:"Árabe",hebrew:"Hebraico",devanagari:"Devanágari",thai:"Tailandês",other:"Outras escritas",num:"Números e símbolos"}},
 ar:{tfSortYear:"حسب السنة",tfSortName:"حسب الاسم",tfPages:k=>`${k} صفحة`,tfScr:{latin:"اللاتينية",kana:"الكانا",han:"الهان (كانجي)",hangul:"الهانغول",cyrillic:"السيريلية",greek:"اليونانية",arabic:"العربية",hebrew:"العبرية",devanagari:"الديفاناغارية",thai:"التايلاندية",other:"كتابات أخرى",num:"أرقام ورموز"}}
};
Object.keys(LISTDICT).forEach(k=>Object.assign(P[k],LISTDICT[k]));
// たか 2026-12-01: no text that explains how the page works, how to operate it, or how it was made. Notes are dates and counts only.
(()=>{const E=["massNote","pNoteS","geoNote"],S=["cntFoot","ftFoot","dayNote","imgFoot","chrHint2","mPlace","tfLegend","massTap"];
 const C={ja:[d=>`${d} 時点。`,n=>`${n}件`],en:[d=>`As of ${d}.`,n=>`${n} artifacts`],zh:[d=>`截至${d}。`,n=>`${n}件`],ko:[d=>`${d} 기준.`,n=>`${n}건`],
  es:[d=>`A ${d}.`,n=>`${n} rastros`],fr:[d=>`Au ${d}.`,n=>`${n} traces`],pt:[d=>`Em ${d}.`,n=>`${n} vestígios`],ar:[d=>`حتى ${d}.`,n=>`${n} أثرًا`]};
 Object.keys(C).forEach(k=>{if(!P[k])P[k]={};const o=P[k];E.forEach(x=>o[x]=()=>"");S.forEach(x=>o[x]="");o.colNote=C[k][0];o.mChr=C[k][1];o.tNote=C[k][1]})})();
// Section headings say what they are about: love and peace (たか 2026-12-01).
const HLP={
ja:{ftH:"愛と平和のために、ひとりの人が重ねた数",nowH:"愛と平和に関する、いまのニュース",talH:"愛と平和に関する痕跡の数",rainH:"きのう読まれた、愛と平和に関する Wikipedia 記事",quoH:"愛と平和に関する名言",hImg:"愛と平和に関する画像",hChr:"愛と平和に関する年表",hTime:"時代ごとの、愛と平和に関する痕跡",hPlace:"愛と平和に関する痕跡のある場所",hExp:"愛と平和に関するすべての痕跡",namH:"愛と平和に関する痕跡に記された名前"},
en:{ftH:"What one person added up for love and peace",nowH:"News on love and peace, now",talH:"Counts of artifacts of love and peace",rainH:"Wikipedia articles on love and peace, read yesterday",quoH:"Words on love and peace",hImg:"Images of love and peace",hChr:"A chronology of love and peace",hTime:"Artifacts of love and peace by era",hPlace:"Where the artifacts of love and peace are",hExp:"Every artifact of love and peace",namH:"Names in the artifacts of love and peace"},
zh:{ftH:"为爱与和平，一个人累积的数字",nowH:"此刻关于爱与和平的新闻",talH:"关于爱与和平的痕迹之数",rainH:"昨天被阅读的爱与和平维基百科条目",quoH:"关于爱与和平的名言",hImg:"关于爱与和平的图像",hChr:"关于爱与和平的年表",hTime:"按时代看爱与和平的痕迹",hPlace:"爱与和平的痕迹所在之处",hExp:"关于爱与和平的所有痕迹",namH:"爱与和平的痕迹中记下的名字"},
ko:{ftH:"사랑과 평화를 위해 한 사람이 쌓은 수",nowH:"지금, 사랑과 평화에 관한 뉴스",talH:"사랑과 평화에 관한 흔적의 수",rainH:"어제 읽힌 사랑과 평화에 관한 위키백과 문서",quoH:"사랑과 평화에 관한 명언",hImg:"사랑과 평화에 관한 이미지",hChr:"사랑과 평화에 관한 연표",hTime:"시대별 사랑과 평화의 흔적",hPlace:"사랑과 평화의 흔적이 있는 곳",hExp:"사랑과 평화에 관한 모든 흔적",namH:"사랑과 평화의 흔적에 적힌 이름"},
es:{ftH:"Lo que una persona sumó por el amor y la paz",nowH:"Noticias sobre el amor y la paz, ahora",talH:"Cifras de rastros del amor y la paz",rainH:"Artículos de Wikipedia sobre el amor y la paz leídos ayer",quoH:"Palabras sobre el amor y la paz",hImg:"Imágenes del amor y la paz",hChr:"Cronología del amor y la paz",hTime:"Rastros del amor y la paz por época",hPlace:"Dónde están los rastros del amor y la paz",hExp:"Todos los rastros del amor y la paz",namH:"Nombres en los rastros del amor y la paz"},
fr:{ftH:"Ce qu’une personne a accumulé pour l’amour et la paix",nowH:"L’actualité de l’amour et de la paix, maintenant",talH:"Le nombre de traces de l’amour et de la paix",rainH:"Les articles Wikipédia sur l’amour et la paix lus hier",quoH:"Paroles sur l’amour et la paix",hImg:"Images de l’amour et de la paix",hChr:"Chronologie de l’amour et de la paix",hTime:"Les traces de l’amour et de la paix par époque",hPlace:"Où se trouvent les traces de l’amour et de la paix",hExp:"Toutes les traces de l’amour et de la paix",namH:"Les noms dans les traces de l’amour et de la paix"},
pt:{ftH:"O que uma pessoa somou pelo amor e pela paz",nowH:"Notícias sobre o amor e a paz, agora",talH:"Números de vestígios do amor e da paz",rainH:"Artigos da Wikipédia sobre o amor e a paz lidos ontem",quoH:"Palavras sobre o amor e a paz",hImg:"Imagens do amor e da paz",hChr:"Cronologia do amor e da paz",hTime:"Vestígios do amor e da paz por época",hPlace:"Onde estão os vestígios do amor e da paz",hExp:"Todos os vestígios do amor e da paz",namH:"Nomes nos vestígios do amor e da paz"},
ar:{ftH:"ما راكمه شخص واحد من أجل الحب والسلام",nowH:"أخبار عن الحب والسلام، الآن",talH:"عدد آثار الحب والسلام",rainH:"مقالات ويكيبيديا عن الحب والسلام التي قُرئت أمس",quoH:"أقوال عن الحب والسلام",hImg:"صور عن الحب والسلام",hChr:"تسلسل زمني للحب والسلام",hTime:"آثار الحب والسلام حسب العصر",hPlace:"أين توجد آثار الحب والسلام",hExp:"كل آثار الحب والسلام",namH:"أسماء في آثار الحب والسلام"}};
Object.keys(HLP).forEach(k=>Object.assign(P[k],HLP[k]));
// たか 2026-12-01: the numbers' footnote, short.
(()=>{const F={ja:"数字は、それぞれの出典に依拠。",en:"Figures as given by their sources.",zh:"数字依据各自的出处。",ko:"숫자는 각 출처에 따름.",es:"Cifras según sus fuentes.",fr:"Chiffres selon leurs sources.",pt:"Números conforme as fontes.",ar:"الأرقام وفق مصادرها."};
 Object.keys(F).forEach(k=>{if(P[k]){P[k].cntFoot=F[k];P[k].ftFoot=F[k]}})})();
// たか 2026-12-01: 「人類と LOVE & PEACE の痕跡を集める」→「人類と LOVE & PEACE の痕跡」
const CNTH={ja:"人類と LOVE & PEACE の痕跡",en:"Artifacts of humanity and LOVE & PEACE",zh:"人类与 LOVE & PEACE 的痕迹",ko:"인류와 LOVE & PEACE의 흔적",es:"Rastros de la humanidad y LOVE & PEACE",fr:"Traces de l’humanité et de LOVE & PEACE",pt:"Vestígios da humanidade e LOVE & PEACE",ar:"آثار البشرية و LOVE & PEACE"};
Object.keys(CNTH).forEach(k=>{P[k].cntH=CNTH[k]});

// たか 2026-12-01: 名言の下に「止める／再開」（下の名言だけ止まる。壁は流れ続ける）
const QSTOP={ja:["止める","再開"],en:["Pause","Resume"],zh:["暂停","继续"],ko:["멈추기","다시 재생"],es:["Pausar","Reanudar"],fr:["Pause","Reprendre"],pt:["Pausar","Retomar"],ar:["إيقاف","استئناف"]};
Object.keys(QSTOP).forEach(k=>{if(P[k]){P[k].quoStop=QSTOP[k][0];P[k].quoGo=QSTOP[k][1]}});

// 歌の川 (thread 「アート・カルチャーの痕跡を見せる」, たか 2026-12-01)
(()=>{const S={
ja:["題名に LOVE と PEACE を含む歌","1点が1作品。左から右へ、1900年から今年まで。","作品",d=>`出典：MusicBrainz（CC0）。${d} 時点。`],
en:["Songs with LOVE and PEACE in the title","One dot per work, from 1900 on the left to this year on the right.","works",d=>`Source: MusicBrainz (CC0), as of ${d}.`],
zh:["标题含有 LOVE 与 PEACE 的歌","一点即一部作品。从左到右，自1900年至今年。","部作品",d=>`出处：MusicBrainz（CC0），截至 ${d}。`],
ko:["제목에 LOVE와 PEACE가 들어간 노래","점 하나가 작품 하나. 왼쪽 1900년부터 오른쪽 올해까지.","작품",d=>`출처: MusicBrainz(CC0), ${d} 기준.`],
es:["Canciones con LOVE y PEACE en el título","Un punto por obra, de 1900 a la izquierda hasta este año a la derecha.","obras",d=>`Fuente: MusicBrainz (CC0), a ${d}.`],
fr:["Chansons avec LOVE et PEACE dans le titre","Un point par œuvre, de 1900 à gauche jusqu’à cette année à droite.","œuvres",d=>`Source : MusicBrainz (CC0), au ${d}.`],
pt:["Canções com LOVE e PEACE no título","Um ponto por obra, de 1900 à esquerda até este ano à direita.","obras",d=>`Fonte: MusicBrainz (CC0), em ${d}.`],
ar:["أغانٍ في عناوينها LOVE و PEACE","كل نقطة عمل واحد، من 1900 يسارًا حتى هذا العام يمينًا.","عملًا",d=>`المصدر: MusicBrainz ‏(CC0)، حتى ${d}.`]};
 Object.keys(S).forEach(k=>{if(P[k])Object.assign(P[k],{songH:S[k][0],songNote:S[k][1],songWorks:S[k][2],songSrc:S[k][3]})})})();

// たか 2026-12-01: the total counts every trace, stored here or counted at its source; daily flows
// (videos, news) are shown beside it and not added. (thread 「アート・カルチャーの痕跡を見せる」)
(()=>{const C={
ja:{db:"このサイトに収めた痕跡",songs:"題名に LOVE・PEACE を含む歌",papers:"平和を題名に含む論文",pax:"和平合意",h:"合計とは別に、1日であらたに生まれている数（前日の分）",yt:"本の動画（題名に LOVE か PEACE）",news:w=>`本のニュース記事（${w}）`,about:v=>`約${v}`},
en:{db:"traces kept on this site",songs:"songs with LOVE or PEACE in the title",papers:"papers with peace in the title",pax:"peace agreements",h:"Not in the total: what appears in a single day (yesterday)",yt:"videos with LOVE or PEACE in the title",news:w=>`news articles (${w})`,about:v=>`about ${v}`},
zh:{db:"本站收录的痕迹",songs:"标题含 LOVE・PEACE 的歌",papers:"标题含和平的论文",pax:"和平协议",h:"不计入总数：一天之内新出现的数量（前一天）",yt:"个视频（标题含 LOVE 或 PEACE）",news:w=>`篇新闻报道（${w}）`,about:v=>`约${v}`},
ko:{db:"이 사이트에 담은 흔적",songs:"제목에 LOVE・PEACE가 들어간 노래",papers:"제목에 평화가 들어간 논문",pax:"평화 협정",h:"합계와 별도로, 하루에 새로 생기는 수(전날 기준)",yt:"개의 동영상(제목에 LOVE 또는 PEACE)",news:w=>`건의 뉴스 기사(${w})`,about:v=>`약 ${v}`},
es:{db:"rastros guardados en este sitio",songs:"canciones con LOVE o PEACE en el título",papers:"artículos con paz en el título",pax:"acuerdos de paz",h:"Fuera del total: lo que aparece en un solo día (ayer)",yt:"vídeos con LOVE o PEACE en el título",news:w=>`noticias (${w})`,about:v=>`unos ${v}`},
fr:{db:"traces conservées sur ce site",songs:"chansons avec LOVE ou PEACE dans le titre",papers:"articles avec paix dans le titre",pax:"accords de paix",h:"Hors total : ce qui paraît en une seule journée (hier)",yt:"vidéos avec LOVE ou PEACE dans le titre",news:w=>`articles de presse (${w})`,about:v=>`environ ${v}`},
pt:{db:"vestígios guardados neste site",songs:"canções com LOVE ou PEACE no título",papers:"artigos com paz no título",pax:"acordos de paz",h:"Fora do total: o que surge num só dia (ontem)",yt:"vídeos com LOVE ou PEACE no título",news:w=>`notícias (${w})`,about:v=>`cerca de ${v}`},
ar:{db:"أثرًا محفوظًا في هذا الموقع",songs:"أغنية في عنوانها LOVE أو PEACE",papers:"بحثًا في عنوانه السلام",pax:"اتفاق سلام",h:"خارج المجموع: ما يظهر في يوم واحد (أمس)",yt:"مقطع فيديو في عنوانه LOVE أو PEACE",news:w=>`مقالًا إخباريًا (${w})`,about:v=>`نحو ${v}`}};
 Object.keys(C).forEach(k=>{const c=C[k];if(P[k])Object.assign(P[k],{colPart:{db:c.db,songs:c.songs,papers:c.papers,pax:c.pax},colFlowH:c.h,colYt:c.yt,colNews:c.news,colAbout:c.about})})})();
// たか 2026-12-01: what counts as one, per source (shown under the total's parts).
(()=>{const U={"ja": "1件の数え方は、それぞれの出典が1件と数える単位に従う。このサイトに収めた痕跡は項目1つ（世界中に広がった運動も1件）、歌はリリース1つ、論文は1本、和平合意は合意文書1つ。", "en": "Each source's own unit counts as one: a trace on this site is one entry (a movement that spread worldwide is one), a song is one release, a paper is one paper, a peace agreement is one agreement document.", "zh": "一件的计法依照各出处自己的单位：本站的痕迹是一个条目（遍及世界的运动也算一件），歌是一次发行，论文是一篇，和平协议是一份协议文件。", "ko": "1건을 세는 방식은 각 출처가 1건으로 세는 단위를 따른다. 이 사이트의 흔적은 항목 하나(세계로 퍼진 운동도 1건), 노래는 발매 하나, 논문은 한 편, 평화 협정은 협정 문서 하나.", "es": "Cada fuente cuenta con su propia unidad: un rastro de este sitio es una entrada (un movimiento extendido por todo el mundo cuenta como uno), una canción es un lanzamiento, un artículo es un artículo y un acuerdo de paz es un documento.", "fr": "Chaque source compte selon sa propre unité : une trace de ce site est une fiche (un mouvement répandu dans le monde entier compte pour un), une chanson est une parution, un article est un article, un accord de paix est un document.", "pt": "Cada fonte conta pela sua própria unidade: um vestígio deste site é uma entrada (um movimento espalhado pelo mundo conta como um), uma canção é um lançamento, um artigo é um artigo e um acordo de paz é um documento.", "ar": "تُعدّ كل وحدة كما يعدّها مصدرها: الأثر في هذا الموقع مدخل واحد (حركة انتشرت في العالم تُعدّ واحدًا)، والأغنية إصدار واحد، والبحث بحث واحد، واتفاق السلام وثيقة اتفاق واحدة."};Object.keys(U).forEach(k=>{if(P[k])P[k].colUnit=U[k]})})();
// global nav labels
const GNL={"ja": {"gnNum": "数字", "gnNow": "いま", "gnQuo": "名言", "gnImg": "画像", "gnChr": "年表", "gnTime": "時代", "gnPlace": "場所", "gnExp": "たどる", "gnNam": "名前", "gnPol": "編集方針", "gnMet": "数え方", "gnWhy": "なぜ作ったか", "gnMenu": "メニュー", "gnClose": "閉じる", "gnLang": "言語"}, "en": {"gnNum": "Numbers", "gnNow": "Now", "gnQuo": "Words", "gnImg": "Images", "gnChr": "Chronology", "gnTime": "Eras", "gnPlace": "Places", "gnExp": "Wander", "gnNam": "Names", "gnPol": "Policy", "gnMet": "Method", "gnWhy": "Why", "gnMenu": "Menu", "gnClose": "Close", "gnLang": "Language"}, "zh": {"gnNum": "数字", "gnNow": "此刻", "gnQuo": "名言", "gnImg": "图像", "gnChr": "年表", "gnTime": "时代", "gnPlace": "地方", "gnExp": "漫游", "gnNam": "名字", "gnPol": "编辑方针", "gnMet": "计数方法", "gnWhy": "为何制作", "gnMenu": "菜单", "gnClose": "关闭", "gnLang": "语言"}, "ko": {"gnNum": "숫자", "gnNow": "지금", "gnQuo": "명언", "gnImg": "이미지", "gnChr": "연표", "gnTime": "시대", "gnPlace": "장소", "gnExp": "둘러보기", "gnNam": "이름", "gnPol": "편집 방침", "gnMet": "집계 방법", "gnWhy": "만든 이유", "gnMenu": "메뉴", "gnClose": "닫기", "gnLang": "언어"}, "es": {"gnNum": "Cifras", "gnNow": "Ahora", "gnQuo": "Palabras", "gnImg": "Imágenes", "gnChr": "Cronología", "gnTime": "Épocas", "gnPlace": "Lugares", "gnExp": "Recorrer", "gnNam": "Nombres", "gnPol": "Política", "gnMet": "Método", "gnWhy": "Por qué", "gnMenu": "Menú", "gnClose": "Cerrar", "gnLang": "Idioma"}, "fr": {"gnNum": "Chiffres", "gnNow": "Maintenant", "gnQuo": "Paroles", "gnImg": "Images", "gnChr": "Chronologie", "gnTime": "Époques", "gnPlace": "Lieux", "gnExp": "Parcourir", "gnNam": "Noms", "gnPol": "Ligne éditoriale", "gnMet": "Méthode", "gnWhy": "Pourquoi", "gnMenu": "Menu", "gnClose": "Fermer", "gnLang": "Langue"}, "pt": {"gnNum": "Números", "gnNow": "Agora", "gnQuo": "Palavras", "gnImg": "Imagens", "gnChr": "Cronologia", "gnTime": "Épocas", "gnPlace": "Lugares", "gnExp": "Percorrer", "gnNam": "Nomes", "gnPol": "Política", "gnMet": "Método", "gnWhy": "Porquê", "gnMenu": "Menu", "gnClose": "Fechar", "gnLang": "Idioma"}, "ar": {"gnNum": "الأرقام", "gnNow": "الآن", "gnQuo": "أقوال", "gnImg": "صور", "gnChr": "التسلسل الزمني", "gnTime": "العصور", "gnPlace": "الأماكن", "gnExp": "تجوّل", "gnNam": "الأسماء", "gnPol": "السياسة التحريرية", "gnMet": "طريقة العدّ", "gnWhy": "لماذا", "gnMenu": "القائمة", "gnClose": "إغلاق", "gnLang": "اللغة"}};
Object.keys(GNL).forEach(k=>{if(P[k])Object.assign(P[k],GNL[k])});
// global nav labels, matched to the current section headings
const GNL2={"ja": {"gnNum": "集めた痕跡", "gnNow": "ニュース", "gnWiki": "Wikipedia", "gnQuo": "名言", "gnImg": "画像", "gnPg": "Webページ", "gnChr": "年表", "gnSong": "歌", "gnTr": "条約", "gnDay": "日", "gnTime": "時代", "gnPlace": "場所", "gnExp": "一覧"}, "en": {"gnNum": "Collected", "gnNow": "News", "gnWiki": "Wikipedia", "gnQuo": "Words", "gnImg": "Images", "gnPg": "Web pages", "gnChr": "Chronology", "gnSong": "Songs", "gnTr": "Treaties", "gnDay": "Days", "gnTime": "Eras", "gnPlace": "Places", "gnExp": "All"}, "zh": {"gnNum": "收集的痕迹", "gnNow": "新闻", "gnWiki": "Wikipedia", "gnQuo": "名言", "gnImg": "图像", "gnPg": "网页", "gnChr": "年表", "gnSong": "歌曲", "gnTr": "条约", "gnDay": "日子", "gnTime": "时代", "gnPlace": "地方", "gnExp": "一览"}, "ko": {"gnNum": "모은 흔적", "gnNow": "뉴스", "gnWiki": "Wikipedia", "gnQuo": "명언", "gnImg": "이미지", "gnPg": "웹페이지", "gnChr": "연표", "gnSong": "노래", "gnTr": "조약", "gnDay": "날", "gnTime": "시대", "gnPlace": "장소", "gnExp": "목록"}, "es": {"gnNum": "Recogidos", "gnNow": "Noticias", "gnWiki": "Wikipedia", "gnQuo": "Palabras", "gnImg": "Imágenes", "gnPg": "Páginas web", "gnChr": "Cronología", "gnSong": "Canciones", "gnTr": "Tratados", "gnDay": "Días", "gnTime": "Épocas", "gnPlace": "Lugares", "gnExp": "Todo"}, "fr": {"gnNum": "Collectés", "gnNow": "Actualités", "gnWiki": "Wikipédia", "gnQuo": "Paroles", "gnImg": "Images", "gnPg": "Pages web", "gnChr": "Chronologie", "gnSong": "Chansons", "gnTr": "Traités", "gnDay": "Jours", "gnTime": "Époques", "gnPlace": "Lieux", "gnExp": "Tout"}, "pt": {"gnNum": "Recolhidos", "gnNow": "Notícias", "gnWiki": "Wikipédia", "gnQuo": "Palavras", "gnImg": "Imagens", "gnPg": "Páginas web", "gnChr": "Cronologia", "gnSong": "Canções", "gnTr": "Tratados", "gnDay": "Dias", "gnTime": "Épocas", "gnPlace": "Lugares", "gnExp": "Tudo"}, "ar": {"gnNum": "الآثار المجموعة", "gnNow": "الأخبار", "gnWiki": "ويكيبيديا", "gnQuo": "أقوال", "gnImg": "صور", "gnPg": "صفحات الويب", "gnChr": "التسلسل الزمني", "gnSong": "أغانٍ", "gnTr": "معاهدات", "gnDay": "أيام", "gnTime": "العصور", "gnPlace": "الأماكن", "gnExp": "الكل"}};
Object.keys(GNL2).forEach(k=>{if(P[k])Object.assign(P[k],GNL2[k])});
// network heading and note (たか 2026-12-02)
const NETH={"ja": {"netH": "愛と平和に関する痕跡のつながり", "netAbout": "中心ほど古く、外側ほど新しい痕跡。扇のひとつひとつが分野。線は、影響を受けた、同じ人が手がけた、同じ賞を受けた、同じ場所や出来事にかかわったなど、Wikidata に記された実際の関係がある痕跡どうしだけを結ぶ。"}, "en": {"netH": "Connections between artifacts of love and peace", "netAbout": "The oldest artifacts sit at the centre and the newest at the edge. Each fan is a field. Lines join only artifacts with an actual relation recorded on Wikidata, such as an influence, the same creator, the same award, or the same place or event."}, "zh": {"netH": "关于爱与和平的痕迹之间的联系", "netAbout": "越靠中心的痕迹越早，越靠外缘越新。每一个扇形是一个领域。线只连接在 Wikidata 上记有实际关系的痕迹，例如受到影响、出自同一人、获得同一奖项、与同一地点或事件相关。"}, "ko": {"netH": "사랑과 평화에 관한 흔적의 연결", "netAbout": "중심일수록 오래되고 바깥일수록 새로운 흔적. 부채꼴 하나하나가 분야. 선은 영향을 받음, 같은 사람의 작품, 같은 상의 수상, 같은 장소나 사건과의 관련 등 Wikidata에 기록된 실제 관계가 있는 흔적끼리만 잇는다."}, "es": {"netH": "Conexiones entre rastros del amor y la paz", "netAbout": "Los rastros más antiguos están en el centro y los más recientes en el borde. Cada abanico es un campo. Las líneas solo unen rastros con una relación real registrada en Wikidata, como una influencia, el mismo autor, el mismo premio o el mismo lugar o acontecimiento."}, "fr": {"netH": "Liens entre les traces de l’amour et de la paix", "netAbout": "Les traces les plus anciennes sont au centre, les plus récentes au bord. Chaque éventail est un domaine. Les lignes ne relient que des traces ayant une relation réelle inscrite dans Wikidata : une influence, le même auteur, le même prix, le même lieu ou événement."}, "pt": {"netH": "Ligações entre vestígios do amor e da paz", "netAbout": "Os vestígios mais antigos ficam no centro e os mais recentes na borda. Cada leque é um campo. As linhas só ligam vestígios com uma relação real registrada no Wikidata, como uma influência, o mesmo autor, o mesmo prêmio ou o mesmo lugar ou acontecimento."}, "ar": {"netH": "الصلات بين آثار الحب والسلام", "netAbout": "الآثار الأقدم في المركز والأحدث عند الحافة. كل مروحة مجال. ولا تصل الخطوط إلا بين آثار تجمعها صلة فعلية مسجلة في ويكي بيانات، مثل التأثر، أو الصانع نفسه، أو الجائزة نفسها، أو المكان أو الحدث نفسه."}};
Object.keys(NETH).forEach(k=>{if(P[k])Object.assign(P[k],NETH[k])});

// たか 2026-12-03: link under the quotes wall names what it leads to
const QMORE={ja:"名言をもっと見る",en:"More quotations",zh:"查看更多名言",ko:"명언 더 보기",es:"Más citas",fr:"Plus de citations",pt:"Mais citações",ar:"المزيد من الأقوال"};
Object.keys(QMORE).forEach(k=>{if(P[k])P[k].quoMore=QMORE[k]});
