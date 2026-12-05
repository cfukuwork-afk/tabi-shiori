// 空港の名前 → 3文字のコード（OurAirports の公開データ。定期便のある大・中規模空港＋閉鎖したベルリン・テーゲル等）
// 予約メールに「London Heathrow」「Berlin-Tegel」「羽田」のように名前だけ書いてあるときに使う
const DATA = `WKK|M|Aleknagik / New Airport|Aleknagik|US|
BBQ|M|Burton-Nibbs International Airport|Codrington|AG|Barbuda International Airport;New Barbuda Airport
HIR|L|Honiara International Airport|Honiara|SB|Henderson Field
MUA|M|Munda Airport|Munda|SB|
INU|M|Nauru International Airport|Yaren|NR|Nauru;Yaren District;Naero
WSI|L|Western Sydney International (Nancy-Bird Walton) Airport|Sydney|AU|Badgerys Creek
AXF|M|Alxa Left Banner Bayanhot Airport|Bayanhot|CN|
VMU|M|Baimuru Airport|Baimuru|PG|
BUA|M|Buka Airport|Buka Island|PG|
OPU|M|Balimo Airport|Balimo|PG|
CMU|M|Chimbu Airport|Kundiawa|PG|
DAU|M|Daru Airport|Daru|PG|
GKA|M|Goroka Airport|Goronka|PG|
GUR|M|Gurney Airport|Gurney|PG|
PNP|M|Girua Airport|Popondetta|PG|
HKN|M|Hoskins Airport|Kimbe|PG|
KMA|M|Kerema Airport|Kerema|PG|
KVG|M|Kavieng Airport|Kavieng|PG|
MAG|M|Madang Airport|Madang|PG|
HGU|M|Mount Hagen Kagamuga Airport|Mount Hagen|PG|
MDU|M|Mendi Airport|Mendi|PG|
MAS|M|Momote Airport|Manus Island|PG|
LAE|L|Nadzab Tomodachi International Airport|Lae|PG|
POM|L|Port Moresby Jacksons International Airport|Port Moresby|PG|
RAB|M|Tokua Airport|Kokopo|PG|
VAI|M|Vanimo Airport|Vanimo|PG|
WBM|M|Wapenamanda Airport|Wapenamanda|PG|
WWK|M|Wewak International Airport|Wewak|PG|
JEG|M|Aasiaat Airport|Aasiaat|GL|Mittarfik Aasiaat;Aasiaat Lufthavn;Egedesminde
CNP|M|Neerlerit Inaat Airport|Neerlerit Inaat|GL|Constable Point;Mittarfik Nerlerit Inaat;Constable Pynt Lufthavn
GOH|L|Nuuk International Airport|Nuuk|GL|Godthåb;Nuussuaq;Mittarfik Nuuk;Nuuk International
JAV|L|Ilulissat Airport|Ilulissat|GL|Mittarfik Ilulissat;Ilulissat Lufthavn;Jakobshavn
KUS|M|Kulusuk Airport|Kulusuk|GL|Kap Dan
NAQ|M|Qaanaaq Airport|Qaanaaq|GL|Mittarfik Qaanaaq;Thule
SFJ|M|Kangerlussuaq International Airport|Kangerlussuaq|GL|Bluie West 8;Sondrestrom Air Base;Sondrestromfjord Air Base
JHS|M|Sisimiut Airport|Sisimiut|GL|
AEY|L|Akureyri International Airport|Akureyri|IS|
EGS|M|Egilsstaðir Airport|Egilsstaðir|IS|
GRY|M|Grímsey Airport|Grímsey/Sandvík|IS|Sandvík
HFN|M|Hornafjörður Airport|Höfn|IS|
IFJ|M|Ísafjörður Airport|Ísafjörður|IS|
KEF|L|Keflavik International Airport|Reykjavík|IS|Keflavik Naval Air Station
RKV|M|Reykjavík Domestic Airport|Reykjavík|IS|
VPN|M|Vopnafjörður Airport|Vopnafjörður|IS|
PRN|L|Priština Adem Jashari International Airport|Prishtina|XK|Pristina;Slatina Air Base
VDC|M|Glauber de Andrade Rocha Airport|Vitória da Conquista|BR|
CUK|M|Caye Caulker Airport|Caye Caulker|BZ|
CYC|M|Caye Chapel Airport|Caye Chapel|BZ|
CZH|M|Corozal Airport|Corozal|BZ|Ranchito Airport
DGA|M|Dangriga Airport|Dangriga|BZ|Stann Creek Airport
SPR|M|John Greif II Airport|San Pedro|BZ|
TZA|M|Sir Barry Bowen Municipal Airport|Belize City|BZ|Belize City Municipal
YAA|M|Anahim Lake Airport|Anahim Lake|CA|
XQU|M|Qualicum Beach Airport|Qualicum Beach|CA|
ZEL|M|Bella Bella (Campbell Island) Airport|Bella Bella|CA|
BZX|M|Bazhong Enyang Airport|Bazhong|CN|
HSC|M|Shaoguan Danxia Airport|Shaoguan|CN|Shaoguan Air Base;Shaoguan Guitou Airport
JGS|M|Jinggangshan Airport|Ji'an|CN|Tiahe Air Base;Ji'an Airport
JNH|M|Jiaxing Nanhu Airport|Xiuzhou, Hangzhou|CN|
DDR|M|Shigatse Tingri Airport|Xigazê (Dingri)|CN|Rikaze Dingri
HQL|M|Tashikuergan Hongqilafu Airport|Tashikuergan|CN|
LSG|M|Leshan Airport|Leshan (Wutongqiao)|CN|
HET|L|Hohhot Shengle International Airport|Hohhot|CN|
ZAT|M|Zhaotong Zhaoyang Airport|Zhaotong|CN|
BFY|M|Bengbu Tenghu Airport|Bengbu|CN|蚌埠滕湖机场
YAG|M|Fort Frances Municipal Airport|Fort Frances|CA|
YAM|M|Sault Ste Marie Airport|Sault Ste Marie|CA|
XKS|M|Kasabonika Airport|Kasabonika|CA|
YAY|M|St. Anthony Airport|St. Anthony|CA|
YAZ|M|Tofino / Long Beach Airport|Tofino|CA|
YBC|M|Baie-Comeau Airport|Baie-Comeau|CA|
QBC|M|Bella Coola Airport|Bella Coola|CA|
YBY|M|Bonnyville Airport|Bonnyville|CA|
YBG|M|Saguenay-Bagotville Airport|Saguenay|CA|Bagotville Airport
YBK|M|Baker Lake Airport|Baker Lake|CA|
YBL|M|Campbell River Airport|Campbell River|CA|
YBR|M|Brandon Municipal Airport|Brandon|CA|
YBX|M|Lourdes-de-Blanc-Sablon Airport|Blanc-Sablon|CA|
YCB|M|Cambridge Bay Airport|Cambridge Bay|CA|
YCD|M|Nanaimo Airport|Nanaimo|CA|
YCG|M|Castlegar/West Kootenay Regional Airport|Castlegar|CA|
YDA|M|Dawson City Airport|Dawson City|CA|
YDF|M|Deer Lake Airport|Deer Lake|CA|
YDN|M|Dauphin Barker Airport|Dauphin|CA|
YEG|L|Edmonton International Airport|Edmonton|CA|
YEV|M|Inuvik Mike Zubko Airport|Inuvik|CA|
YFB|M|Iqaluit Airport|Iqaluit|CA|Frobisher Bay Air Base
YFC|M|Fredericton International Airport|Fredericton|CA|
YFS|M|Fort Simpson Airport|Fort Simpson|CA|
YGL|M|La Grande Rivière Airport|La Grande Rivière|CA|
YGP|M|Michel-Pouliot Gaspé Airport|Gaspé|CA|
YGR|M|Îles-de-la-Madeleine Airport|Les Îles-de-la-Madeleine|CA|
YGV|M|Havre-Saint-Pierre Airport|Havre-Saint-Pierre|CA|
YGW|M|Kuujjuarapik Airport|Kuujjuarapik|CA|
YHM|L|John C. Munro Hamilton International Airport|Hamilton|CA|Mount Hope Airport
YHU|M|Montréal / Saint-Hubert Metropolitan Airport|Montréal|CA|
YHY|M|Hay River / Merlyn Carter Airport|Hay River|CA|
YHZ|L|Halifax / Stanfield International Airport|Halifax|CA|Robert L. Stanfield International Airport
YIF|M|St Augustin Airport|St-Augustin|CA|Pakuashipi Airport
YIV|M|Island Lake Airport|Island Lake|CA|
YKA|M|Kamloops John Moose Fulton Field Regional Airport|Kamloops|CA|Fulton
YKF|M|Region of Waterloo International Airport|Breslau|CA|Breslau;Kitchener;Waterloo;Cambridge
YKL|M|Schefferville Airport|Schefferville|CA|
YLL|M|Lloydminster Airport|Lloydminster|CA|
YLK|M|Barrie-Lake Simcoe Regional Airport|Barrie|CA|Oro Station
YLW|L|Kelowna International Airport|Kelowna|CA|Kelowna;Okanagan
YMM|M|Fort McMurray International Airport|Fort McMurray|CA|
YMO|M|Moosonee Airport|Moosonee|CA|
YMT|M|Chapais Airport|Chibougamau|CA|
YMX|M|Montreal Mirabel International Airport|Montréal|CA|
YNA|M|Natashquan Airport|Natashquan|CA|
YND|M|Ottawa / Gatineau Airport|Gatineau|CA|
YNL|M|Points North Landing Airport|Points North Landing|CA|
YOJ|M|High Level Airport|High Level|CA|
YOW|L|Ottawa Macdonald-Cartier International Airport|Ottawa|CA|Uplands
YPA|M|Prince Albert Glass Field|Prince Albert|CA|
YPE|M|Peace River Airport|Peace River|CA|
YPL|M|Pickle Lake Airport|Pickle Lake|CA|
YPN|M|Port-Menier Airport|Port-Menier|CA|Anticosti
YPQ|M|Peterborough Regional Airport|Peterborough|CA|
YPR|M|Prince Rupert Airport|Prince Rupert|CA|
YPW|M|Powell River Airport|Powell River|CA|
YPX|M|Puvirnituq Airport|Puvirnituq|CA|
YPY|M|Fort Chipewyan Airport|Fort Chipewyan|CA|
YPZ|M|Burns Lake Airport|Burns Lake|CA|
YQA|M|Muskoka Airport|Gravenhurst|CA|
YQB|L|Quebec Jean Lesage International Airport|Quebec|CA|Quebec City
YQD|M|The Pas Airport|The Pas|CA|
YQG|L|Windsor International Airport|Windsor|CA|
YQH|M|Watson Lake Airport|Watson Lake|CA|
YQK|M|Kenora Airport|Kenora|CA|
YQL|M|Lethbridge County Airport|Lethbridge|CA|Kenyon Field
YQM|M|Greater Moncton Roméo LeBlanc International Airport|Moncton|CA|Moncton
YQN|M|Nakina Airport|Nakina|CA|
YQQ|M|Comox Valley International Airport / CFB Comox|Comox|CA|CFB Comox
YQR|M|Regina International Airport|Regina|CA|Roland J. Groome International
YQT|M|Thunder Bay International Airport|Thunder Bay|CA|
YQU|M|Grande Prairie Airport|Grande Prairie|CA|
YQX|M|Gander International Airport|Gander|CA|CFB Gander
YQY|M|Sydney / J.A. Douglas McCurdy Airport|Sydney|CA|
YQZ|M|Quesnel Airport|Quesnel|CA|
YRB|M|Resolute Bay Airport|Resolute Bay|CA|
YRJ|M|Roberval Airport|Roberval|CA|
YRL|M|Red Lake Airport|Red Lake|CA|
YRO|M|Ottawa / Rockcliffe Airport|Ottawa|CA|
YRT|M|Rankin Inlet Airport|Rankin Inlet|CA|
YSB|M|Sudbury Airport|Sudbury|CA|
YSF|M|Stony Rapids Airport|Stony Rapids|CA|
YSJ|M|Saint John Airport|Saint John|CA|
YSM|M|Fort Smith Airport|Fort Smith|CA|
YCM|M|Niagara District Airport|Niagara-on-the-Lake|CA|Saint Catharines
YTH|M|Thompson Airport|Thompson|CA|
YTS|M|Timmins/Victor M. Power|Timmins|CA|Timmins Victor M. Power Airport
YTZ|M|Billy Bishop Toronto City Airport|Toronto|CA|Toronto Island Airport
YUL|L|Montreal / Pierre Elliott Trudeau International Airport|Montréal|CA|Dorval Airport
YUX|M|Hall Beach Airport|Sanirajak|CA|
YUY|M|Rouyn Noranda Airport|Rouyn-Noranda|CA|
YVB|M|Bonaventure Airport|Bonaventure|CA|
YVC|M|La Ronge Airport|La Ronge|CA|
YVO|M|Val-d'Or Airport|Val-d'Or|CA|
YVP|M|Kuujjuaq Airport|Kuujjuaq|CA|
YVQ|M|Norman Wells Airport|Norman Wells|CA|
YVR|L|Vancouver International Airport|Vancouver|CA|
YVV|M|Wiarton Airport|Wiarton|CA|
YWG|L|Winnipeg / James Armstrong Richardson International Airport|Winnipeg|CA|CFB Winnipeg
YWK|M|Wabush Airport|Wabush|CA|
YWL|M|Williams Lake Airport|Williams Lake|CA|
YXC|M|Cranbrook/Canadian Rockies International Airport|Cranbrook|CA|
YXE|L|Saskatoon John G. Diefenbaker International Airport|Saskatoon|CA|
YXH|M|Medicine Hat Regional Airport|Medicine Hat|CA|
YXJ|M|Fort St John / North Peace Regional Airport|Fort Saint John|CA|
YXL|M|Sioux Lookout Airport|Sioux Lookout|CA|
YXS|M|Prince George (International) Airport|Prince George|CA|Prince George International
YXT|M|Northwest Regional Airport Terrace-Kitimat|Terrace|CA|
YXU|M|London International Airport|London|CA|
YXX|M|Abbotsford International Airport|Abbotsford|CA|
YXY|M|Whitehorse / Erik Nielsen International Airport|Whitehorse|CA|
YYB|M|North Bay Jack Garland Airport|North Bay|CA|Jack Garland Airport;CFB North Bay
YYC|L|Calgary International Airport|Calgary|CA|McCall Field
YYD|M|Smithers Airport|Smithers|CA|
YYE|M|Fort Nelson Airport|Fort Nelson|CA|
YYF|M|Penticton Regional Airport|Penticton|CA|
YYG|M|Charlottetown Airport|Charlottetown|CA|
YYJ|L|Victoria International Airport|Victoria|CA|
YYL|M|Lynn Lake Airport|Lynn Lake|CA|
YYQ|M|Churchill Airport|Churchill|CA|
YYR|M|Goose Bay Airport|Goose Bay|CA|CFB Goose Bay
YYT|L|St. John's International Airport|St. John's|CA|
YYY|M|Mont Joli Airport|Mont-Joli|CA|
YYZ|L|Toronto Pearson International Airport|Toronto|CA|Toronto International Airport;Malton
YZF|M|Yellowknife International Airport|Yellowknife|CA|
YZP|M|Sandspit Airport|Sandspit|CA|Queen Charlotte Islands;Haida Gwaii
YZS|M|Coral Harbour Airport|Coral Harbour|CA|
YZT|M|Port Hardy Airport|Port Hardy|CA|
YZU|M|Whitecourt Airport|Whitecourt|CA|
YZV|M|Sept-Îles Airport|Sept-Îles|CA|
ZBF|M|Bathurst Airport|South Tetagouche|CA|
ZMT|M|Masset Airport|Masset|CA|
ZSJ|M|Sandy Lake Airport|Sandy Lake|CA|
BJA|L|Soummam–Abane Ramdane Airport|Béjaïa|DZ|Béjaïa;Soummam
ALG|L|Houari Boumediene Airport|Algiers|DZ|Algiers;Maison Blanche
DJG|L|Tiska Djanet Airport|Djanet|DZ|Cheikh Amoud Ben el Mokhtar;Djanet Inedbirene Airport
VVZ|M|Illizi Takhamalt Airport|Illizi|DZ|
QSF|M|Ain Arnat Airport|Sétif|DZ|Sétif International Airport;8 Mai 45 Airport
TMR|L|Aguenar – Hadj Bey Akhamok Airport|Tamanrasset|DZ|
GJL|L|Jijel Ferhat Abbas Airport|Tahir|DZ|
MZW|M|Mecheria Airport|Mecheria|DZ|
AAE|L|Annaba Rabah Bitat Airport|Annaba|DZ|Les Salines Airport;El Mellah Airport;Annabah
CZL|L|Mohamed Boudiaf International Airport|Constantine|DZ|
TEE|M|Cheikh Larbi Tébessi Airport|Tébessi|DZ|
BLJ|L|Batna Mostefa Ben Boulaid Airport|Batna|DZ|
TIN|M|Tindouf Airport|Tindouf|DZ|
CFK|L|Chlef Aboubakr Belkaid International Airport|Chlef|DZ|Ech Cheliff Airport
TLM|L|Zenata – Messali El Hadj Airport|Zenata|DZ|Tlemcen
ORN|L|Oran Es-Sénia (Ahmed Ben Bella) International Airport|Es-Sénia|DZ|Es Senia
CBH|M|Béchar Boudghene Ben Ali Lotfi Airport|Béchar|DZ|Béchar Ouakda Airport
BMW|M|Bordj Badji Mokhtar Airport|Bordj Badji Mokhtar|DZ|
AZR|M|Touat-Cheikh Sidi Mohamed Belkebir Airport|Adrar|DZ|لكبير  مطار أدرار – توات الشيخ سيدي محمد بن
BSK|L|Biskra - Mohamed Khider Airport|Biskra|DZ|
ELG|M|El Golea Airport|El Menia|DZ|
GHA|M|Noumérat - Moufdi Zakaria Airport|El Atteuf|DZ|Ghardaïa
HME|M|Hassi Messaoud-Oued Irara Krim Belkacem Airport|Hassi Messaoud|DZ|
INZ|M|In Salah Airport|In Salah|DZ|
TGR|M|Touggourt Sidi Madhi Airport|Touggourt|DZ|
LOO|M|Laghouat - Molay Ahmed Medeghri Airport|Laghouat|DZ|
ELU|M|Guemar Airport - مطار قمار بالوادي|Guemar|DZ|
TMX|M|Timimoun Airport|Timimoun|DZ|
OGX|M|Ain Beida Airport|Ouargla|DZ|Ain el Beida;Sedrata Airfield
IAM|M|Zarzaitine - In Aménas Airport|In Aménas|DZ|
COO|L|Cotonou Cadjehoun International Airport|Cotonou|BJ|
OUA|L|Ouagadougou Thomas Sankara International Airport|Ouagadougou|BF|
BOY|L|Bobo Dioulasso Airport|Bobo Dioulasso|BF|
ACC|L|Kotoka International Airport|Accra|GH|
TML|L|Yakubu Tali International Airport|Tamale|GH|Tamale International Airport
KMS|L|Prempeh I International Airport|Kumasi|GH|
NYI|M|Sunyani Airport|Sunyani|GH|Bono Airport
TKD|M|Takoradi Airport|Sekondi-Takoradi|GH|
ABJ|L|Félix-Houphouët-Boigny International Airport|Abidjan|CI|Port Bouët
BYK|M|Bouaké Airport|Bouaké|CI|
HGO|M|Korhogo Airport|Korhogo|CI|
SPY|M|San Pedro Airport||CI|
DKA|M|Umaru Musa Yar'adua Airport|Katsina|NG|Katsina Airport
ABV|L|Nnamdi Azikiwe International Airport|Abuja|NG|
QUO|M|Akwa Ibom International Airport|Uyo|NG|
AKR|M|Akure Airport|Akure|NG|
ABB|L|Asaba International Airport|Asaba|NG|Onitsha
BCU|L|Sir Abubakar Tafawa Balewa Bauchi State International Airport|Bauchi|NG|Bauchi State Airport
BNI|M|Benin Airport|Benin|NG|
CBQ|M|Margaret Ekpo International Airport|Calabar|NG|
ENU|L|Akanu Ibiam International Airport|Enegu|NG|Enegu Airport
GMO|M|Gombe Lawanti International Airport|Gombe|NG|
IBA|M|Ibadan Airport|Ibadan|NG|
ILR|L|General Tunde Idiagbon International Airport|Ilorin/Ogbomosho|NG|Ilorin International Airport
QOW|M|Sam Mbakwe International Cargo Airport|Owerri|NG|Imo Airport;Imo State Airport
JOS|M|Yakubu Gowon Airport|Jos|NG|
KAD|L|Kaduna International Airport|Kaduna|NG|
KAN|L|Mallam Aminu Kano International Airport|Kano|NG|
MIU|L|Maiduguri International Airport|Maiduguri|NG|
MDI|M|Makurdi Airport|Makurdi|NG|
LOS|L|Murtala Muhammed International Airport|Lagos|NG|
PHC|L|Port Harcourt International Airport|Port Harcourt|NG|
SKO|L|Sadiq Abubakar III International Airport|Sokoto|NG|Sultan Saddik Abubakar Airport
QRW|M|Warri Airport|Okpe|NG|Osubi Airport;Shell
YOL|M|Yola Airport|Yola|NG|
NIM|L|Diori Hamani International Airport|Niamey|NE|
ZND|M|Zinder Airport|Zinder|NE|
TBJ|M|Tabarka-Aïn Draham International Airport|Tabarka|TN|Tabarka 7 Novembre Airport
MIR|M|Monastir Habib Bourguiba International Airport|Monastir|TN|
NBE|M|Enfidha - Hammamet International Airport|Enfidha|TN|
TUN|L|Tunis Carthage International Airport|Tunis|TN|Aéroport international de Tunis-Carthage;مطار تونس قرطاج الدولي
DJE|L|Djerba Zarzis International Airport|Mellita|TN|
SFA|M|Sfax Thyna International Airport|Sfax|TN|
TOE|M|Tozeur Nefta International Airport|Tozeur|TN|
LFW|L|Lomé–Tokoin International Airport|Lomé|TG|Gnassingbe Eyadema International Airport
ANR|M|Antwerp International Airport (Deurne)|Antwerp|BE|
BRU|L|Brussels Airport|Zaventem|BE|Brussels National;Zaventem
CRL|L|Brussels South Charleroi Airport|Charleroi|BE|Gosselies Airport
LGG|M|Liège Airport|Grâce-Hollogne|BE|Bierset
OST|L|Ostend-Bruges International Airport|Oostende|BE|Ostend-Bruges International Airport
HDF|M|Heringsdorf Airport|Zirchow|DE|
BER|L|Berlin Brandenburg Airport|Berlin|DE|Willy Brandt
DRS|L|Dresden Airport|Dresden|DE|
ERF|L|Erfurt-Weimar Airport|Erfurt|DE|Flughafen Erfurt-Weimar
FRA|L|Frankfurt Main Airport|Frankfurt am Main|DE|Frankfurt am Main;Frankfurt Main;Rhein-Main Air Base;Zeppelinheim;フランクフルト空港
FMO|L|Münster Osnabrück Airport|Greven|DE|
HAM|L|Hamburg Helmut Schmidt Airport|Hamburg|DE|Hamburg-Fuhlsbüttel Airport
CGN|L|Cologne Bonn Airport|Köln (Cologne)|DE|Köln
DUS|L|Düsseldorf Airport|Düsseldorf|DE|
MUC|L|Munich Airport|Munich|DE|Franz Josef Strauss Airport;Flughafen München Franz Josef Strauß;ミュンヘン空港
NUE|L|Nuremberg Airport|Nuremberg|DE|Nürnberg
LEJ|L|Leipzig/Halle Airport|Schkeuditz|DE|Schkeuditz Airport
SCN|M|Saarbrücken Airport|Saarbrücken|DE|
STR|L|Stuttgart Airport|Stuttgart|DE|
HAJ|L|Hannover Airport|Hannover|DE|
BRE|L|Bremen Airport|Bremen|DE|
HHN|M|Frankfurt-Hahn Airport|Frankfurt am Main (Lautzenhausen)|DE|
MHG|M|Mannheim-City Airport|Mannheim|DE|Mannheim
LBC|M|Lübeck Blankensee Airport|Lübeck|DE|
FMM|L|Memmingen Allgau Airport|Memmingen|DE|
PAD|L|Paderborn Lippstadt Airport|Büren|DE|
NRN|L|Weeze (Niederrhein) Airport|Weeze|DE|Niederrhein Airport;RAF Laarbruch;Düsseldorf Regional;Weeze
DTM|L|Dortmund Airport|Dortmund|DE|
FDH|L|Bodensee Airport Friedrichshafen|Friedrichshafen|DE|Bodensee Airport Friedrichshafen
FKB|L|Karlsruhe Baden-Baden Airport|Rheinmünster|DE|Baden Airpark
KSF|L|Kassel Airport|Calden|DE|Kassel-Calden
GWT|M|Westerland Sylt Airport|Sylt|DE|
KDL|M|Kärdla Airport|Kärdla|EE|
URE|M|Kuressaare Airport|Kuressaare|EE|
EPU|M|Pärnu Airport|Pärnu|EE|
TLL|L|Lennart Meri Tallinn Airport|Tallinn|EE|Tallinna Lennujaam
TAY|M|Tartu Airport|Tartu|EE|Reola;Ülenurme Airport
ENF|M|Enontekio Airport|Enontekio|FI|
HEL|L|Helsinki Vantaa Airport|Helsinki (Vantaa)|FI|ヘルシンキ空港
IVL|L|Ivalo Airport|Ivalo|FI|
JOE|M|Joensuu Airport|Joensuu|FI|
JYV|M|Jyväskylä Airport|Jyväskylän Maalaiskunta|FI|
KEM|M|Kemi-Tornio Airport|Kemi / Tornio|FI|
KAJ|M|Kajaani Airport|Kajaani|FI|
KOK|M|Kokkola-Pietarsaari Airport|Kokkola / Kruunupyy|FI|Kronoby Airport
KAO|M|Kuusamo Airport|Kuusamo|FI|
KTT|L|Kittilä International Airport|Kittilä|FI|
KUO|L|Kuopio Airport|Kuopio / Siilinjärvi|FI|
LPP|L|Lappeenranta Airport|Lappeenranta|FI|
MHQ|M|Mariehamn Airport|Mariehamn|FI|
OUL|L|Oulu Airport|Oulu / Oulunsalo|FI|
POR|M|Pori Airport|Pori|FI|
RVN|L|Rovaniemi Airport|Rovaniemi|FI|
SVL|M|Savonlinna Airport|Savonlinna|FI|
TMP|L|Tampere-Pirkkala Airport|Tampere / Pirkkala|FI|
TKU|L|Turku Airport|Turku|FI|
VAA|L|Vaasa Airport|Vaasa|FI|
BFS|L|Belfast International Airport|Belfast|GB|Aldergrove;RAF Aldergrove
BHD|M|George Best Belfast City Airport|Belfast|GB|
LDY|M|City of Derry Airport|Derry, Derry and Strabane|GB|Londonderry Eglinton Airport
BHX|L|Birmingham Airport|Birmingham, West Midlands|GB|Birmingham International Airport
MAN|L|Manchester Airport|Manchester, Greater Manchester|GB|Ringway Airport;RAF Ringway
CAL|M|Campbeltown Airport|Campbeltown|GB|Kintyre;RAF Machrihanish;Kinlochkilkerran
EOI|M|Eday Airport|Eday|GB|London Airport
CWL|L|Cardiff International Airport|Cardiff|GB|Caerdydd;Cardiff International Airport;Maes Awyr Caerdydd;Rhoose;Y Rhws
BRS|L|Bristol Airport|Bristol|GB|Lulsgate Bottom
LPL|L|Liverpool John Lennon Airport|Liverpool|GB|
LTN|L|London Luton Airport|Luton, Luton|GB|
BOH|M|Bournemouth Airport|Bournemouth|GB|RAF Hurn
SOU|M|Southampton Airport|Southampton|GB|RAF Eastleigh;RAF Southampton
NQY|M|Cornwall Airport Newquay|Newquay, Cornwall|GB|St Mawgan
ACI|M|Alderney Airport|Saint Anne|GG|The Blaye;Channel Islands
GCI|M|Guernsey Airport|Saint Peter Port|GG|Channel Islands
JER|M|Jersey Airport|St. Peter|JE|Channel Islands
LGW|L|London Gatwick Airport|London|GB|Crawley;Charlwood;ガトウィック空港;ガトウィック
LCY|M|London City Airport|London|GB|
LHR|L|London Heathrow Airport|London|GB|Londres;ヒースロー空港;ヒースロー
SEN|M|London Southend Airport|Southend-on-Sea, Essex|GB|RAF Rochford
HUY|M|Humberside Airport|Grimsby, Lincolnshire|GB|RAF Kirmington
LBA|L|Leeds Bradford Airport|Leeds, West Yorkshire|GB|
IOM|L|Isle of Man Airport|Castletown, Rushen|IM|Ronaldsway;Douglas
NCL|L|Newcastle International Airport|Newcastle upon Tyne, Tyne and Wear|GB|
MME|M|Teesside International Airport|Darlington, Durham|GB|Durham Tees Valley Airport;RAF Middleton St George;Tees-Side
EMA|L|East Midlands Airport|Nottingham, Leicestershire|GB|RAF Castle Donington
KOI|M|Kirkwall Airport|Kirkwall, Orkney Islands|GB|RNAS Grimsetter;HMS Robin
LSI|M|Sumburgh Airport|Lerwick, Shetland|GB|Shetlands
WIC|M|Wick John O'Groats Airport|Wick|GB|
ABZ|L|Aberdeen International Airport|Aberdeen|GB|Dyce
INV|M|Inverness Airport|Inverness, Highland|GB|
GLA|L|Glasgow Airport|Glasgow|GB|Port-adhair Eadar-nàiseanta Ghlaschu;RAF Abbotsinch;RAF Ayr
EDI|L|Edinburgh Airport|Ingliston, Edinburgh|GB|
ILY|M|Islay Airport|Isle of Islay, Argyll and Bute|GB|Glenegedale;Islay;Port Ellen
PIK|L|Glasgow Prestwick Airport|Prestwick, South Ayrshire|GB|
BEB|M|Benbecula Airport|Balivanich, Eilean Siar|GB|
DND|M|Dundee Airport|Dundee|GB|
SYY|M|Stornoway Airport|Stornoway, Western Isles|GB|Lewis
BRR|M|Barra Airport|Eoligarry, Eilean Siar|GB|Barra Eoligarry Airport;Barra Island
TRE|M|Tiree Airport|Balemartine, Argyll and Bute|GB|Inner Hebrides
NWI|M|Norwich Airport|Norwich, Norfolk|GB|RAF Horsham St Faith
STN|L|London Stansted Airport|London, Essex|GB|スタンステッド空港
EXT|M|Exeter International Airport|Exeter, Devon|GB|
MPN|M|Mount Pleasant Airport / RAF Mount Pleasant|Mount Pleasant|FK|RAF Mount Pleasant
AMS|L|Amsterdam Airport Schiphol|Amsterdam|NL|スキポール空港
MST|L|Maastricht Aachen Airport|Maastricht|NL|
EIN|L|Eindhoven Airport|Eindhoven|NL|Welschap Airport
GRQ|L|Groningen Airport Eelde|Groningen|NL|
RTM|L|Rotterdam The Hague Airport|Rotterdam|NL|Vliegveld Zestienhoven
ORK|L|Cork International Airport|Cork|IE|Aerfort Chorcaí
CFN|M|Donegal Airport|Donegal|IE|Gweedore
DUB|L|Dublin Airport|Dublin|IE|Aerfort Bhaile Átha Cliath
NOC|L|Ireland West Airport Knock|Charlestown|IE|Connaught;Horan International Airport
KIR|M|Kerry Airport|Farranfore|IE|
SNN|L|Shannon Airport|Shannon|IE|
AAR|L|Aarhus Airport|Aarhus|DK|Tirstrup
BLL|L|Billund Airport|Billund|DK|
CPH|L|Copenhagen Kastrup Airport|Copenhagen|DK|København;Malmö
EBJ|M|Esbjerg Airport|Esbjerg|DK|offshore;North Sea
KRP|M|Midtjyllands Airport / Air Base Karup|Karup|DK|Karup Airport
ODE|L|Odense Hans Christian Andersen Airport|Odense|DK|Beldringe
RKE|M|Copenhagen Roskilde Airport|Roskilde|DK|København;Copenhagen
RNN|M|Bornholm Airport|Rønne|DK|Roenne
SGD|M|Sønderborg Airport|Sønderborg|DK|Sonderborg;Soenderborg
FAE|L|Vágar Airport|Vágar|FO|Faroes;RAF Vágar
AAL|L|Aalborg Airport|Aalborg|DK|
LUX|L|Luxembourg-Findel International Airport|Luxembourg|LU|
AES|L|Ålesund Airport|Ålesund|NO|Vigra;Ålesund Vigra Airport
ANX|M|Andøya Airport, Andenes|Andenes|NO|
ALF|M|Alta Airport|Alta|NO|
BNN|M|Brønnøysund Airport, Brønnøy|Brønnøy|NO|Bronnoy
BOO|L|Bodø Airport|Bodø|NO|Bodø Air Force Base;Bodø Main Air Station
BGO|L|Bergen Airport, Flesland|Bergen|NO|
BJF|M|Båtsfjord Airport|Båtsfjord|NO|
BVG|M|Berlevåg Airport|Berlevåg|NO|
KRS|L|Kristiansand Airport|Kristiansand(Kjevik)|NO|Kjevik Airport
BDU|M|Bardufoss Airport|Målselv|NO|
EVE|L|Harstad/Narvik Airport|Evenes|NO|Harstad/Narvik lufthavn;Evenes;Evenes Airport
FRO|M|Florø Airport|Florø|NO|Floro
OSL|L|Oslo-Gardermoen International Airport|Oslo (Gardermoen)|NO|
HAU|M|Haugesund Airport, Karmøy|Karmøy|NO|Karmoy
HFT|M|Hammerfest Airport|Hammerfest|NO|
HVG|M|Honningsvåg Airport, Valan|Honningsvåg|NO|North Cape Airport
KSU|M|Kristiansund Airport, Kvernberget|Kvernberget|NO|Kristiansund lufthavn;Kvernberget
KKN|M|Kirkenes Airport, Høybuktmoen|Kirkenes|NO|
LKN|M|Leknes Airport|Leknes|NO|Leknes lufthavn
MEH|M|Mehamn Airport|Mehamn|NO|
MOL|M|Molde Airport, Årø|Årø|NO|Aro
MJF|M|Mosjøen Airport, Kjærstad|Mosjøen|NO|
LKL|M|Lakselv Airport, Banak|Lakselv|NO|North Cape Airport
OLA|M|Ørland Airport|Ørland|NO|Orland
HOV|M|Ørsta-Volda Airport, Hovden|Ørsta|NO|
MQN|M|Mo i Rana Airport, Røssvoll|Mo i Rana|NO|
RVK|M|Rørvik Airport, Ryum|Rørvik|NO|
RRS|M|Røros Airport|Røros|NO|Roros
LYR|M|Svalbard Airport, Longyear|Longyearbyen|NO|
SVJ|M|Svolvær Airport, Helle|Svolvær|NO|Svolvær lufthavn;Helle
SKN|M|Stokmarknes Airport, Skagen|Hadsel|NO|Stokmarknes lufthavn;Skagen
SRP|M|Stord Airport, Sørstokken|Leirvik|NO|Sorstokken;Sørstokken
SOJ|M|Sørkjosen Airport|Sørkjosen|NO|
VAW|M|Vardø Airport, Svartnes|Vardø|NO|
SSJ|M|Sandnessjøen Airport, Stokka|Alstahaug|NO|
TOS|L|Tromsø Airport|Tromsø|NO|Langnes;Tromsøya;Tromso
TRF|L|Sandefjord Airport, Torp|Sandefjord(Torp)|NO|Torp
TRD|L|Trondheim Airport, Værnes|Trondheim|NO|
VDS|M|Vadsø Airport|Vadsø|NO|
SVG|L|Stavanger Airport, Sola|Stavanger|NO|Sola Air Station;Stavanger lufthavn;Sola
BZG|M|Ignacy Jan Paderewski Bydgoszcz Airport|Bydgoszcz|PL|Szwederowo;Bromberg
GDN|L|Gdańsk Lech Wałęsa Airport|Gdańsk|PL|Gdańsk-Rębiechowo
KRK|L|Kraków John Paul II International Airport|Balice|PL|Krakov
KTW|L|Katowice Wojciech Korfanty International Airport|Katowice|PL|Pyrzowice;Dąbrowa Górnicza;Katowice;Silesia;Silesia Metropolis;Gliwice;Piekary Śląskie;Bytom;Zabrze;Sosnowiec
LUZ|L|Lublin Airport|Lublin|PL|
LCJ|L|Łódź Władysław Reymont Airport|Łódź|PL|Lublinek
WMI|L|Warsaw Modlin Airport|Nowy Dwór Mazowiecki|PL|Warsaw;Warszawa
POZ|L|Poznań-Ławica Airport|Poznań|PL|Poznań–Ławica Henryk Wieniawski Airport
RDO|M|Warsaw Radom Airport|Radom|PL|Radom Military Air Base;Radom-Sadków Airport;Warszawa-Radom;Lotnisko Warszawa-Radom im. Bohaterów Radomskiego Czerwca 19
RZE|L|Rzeszów-Jasionka Airport|Jasionka|PL|
SZZ|L|Solidarity Szczecin–Goleniów Airport|Szczecin(Glewice)|PL|Solidarność;Glewice;Port Lotniczy Szczecin–Goleniów im. NSZZ Solidarność
SZY|M|Olsztyn-Mazury Airport|Szymany|PL|
WAW|L|Warsaw Chopin Airport|Warsaw|PL|Okęcie;Warszawa
WRO|L|Copernicus Wrocław Airport|Wrocław|PL|Strachowice;Breslau;Wroclaw
IEG|M|Zielona Góra-Babimost Airport|Nowe Kramsko|PL|
RNB|M|Ronneby Airport|Ronneby|SE|
GOT|L|Göteborg Landvetter Airport|Göteborg|SE|Göteborg-Landvetter;Gothenburg
JKG|M|Jönköping Airport|Jönköping|SE|
THN|M|Trollhättan-Vänersborg Airport|Trollhättan|SE|
MXX|M|Mora Airport|Mora|SE|
NYO|L|Stockholm Skavsta Airport|Nyköping|SE|
SCR|L|Scandinavian Mountains Airport|Malung-Sälen|SE|Sälens Flygplats;Trysil;Sälen Trysil Airport;Sälen/Scandinavian Mountains Airport
KLR|M|Kalmar Airport|Kalmar|SE|
MMX|L|Malmö Sturup Airport|Malmö|SE|
HAD|M|Halmstad Airport|Halmstad|SE|
VXO|M|Växjö Kronoberg Airport|Växjö|SE|
GEV|M|Gällivare Airport|Gällivare|SE|
KRF|M|Kramfors-Sollefteå Höga Kusten Airport|Nyland|SE|
LYC|M|Lycksele Airport|Lycksele|SE|
SDL|M|Sundsvall-Härnösand Airport|Sundsvall/ Härnösand|SE|
OER|M|Örnsköldsvik Airport|Örnsköldsvik|SE|
KRN|L|Kiruna Airport|Kiruna|SE|
SFT|M|Skellefteå Airport|Skellefteå|SE|
UME|L|Umeå Airport|Umeå|SE|
VHM|M|Vilhelmina South Lapland Airport|Vilhelmina|SE|
AJR|M|Arvidsjaur Airport|Arvidsjaur|SE|
OSD|M|Åre Östersund Airport|Östersund|SE|F4 Frösön Air Base;Östersund–Frösön Airport
ORB|M|Örebro Airport|Örebro|SE|
KSD|M|Karlstad Airport|Karlstad|SE|
VST|L|Stockholm Västerås Airport|Stockholm / Västerås|SE|
LLA|L|Luleå Airport|Luleå|SE|Kallax Air Base
ARN|L|Stockholm-Arlanda Airport|Stockholm|SE|
BMA|M|Stockholm-Bromma Airport|Stockholm|SE|
BLE|M|Dala Airport|Borlange|SE|
LPI|L|Linköping City Airport|Linköping|SE|
NRK|M|Norrköping Airport|Norrköping|SE|Kungsangen
TYF|M|Torsby Airport|Torsby|SE|
VBY|L|Visby Airport|Visby|SE|
AGH|M|Ängelholm-Helsingborg Airport|Ängelholm|SE|Ängelholm Air Base
FCN|M|Sea-Airport Cuxhaven/Nordholz / Nordholz Naval Airbase|Wurster Nordseeküste|DE|Cuxhaven;Fliegerhorst Nordholz;Flughafen Cuxhaven/Nordholz
RLG|M|Rostock-Laage Airport|Laage|DE|
RIX|L|Riga International Airport|Riga|LV|
KUN|L|Kaunas International Airport|Kaunas|LT|Kauno tarptautinis Oro Uostas
PLQ|L|Palanga International Airport|Palanga|LT|
VNO|L|Vilnius International Airport|Vilnius|LT|
BFN|L|Bram Fischer International Airport|Bloemfontein|ZA|AFB Bloemspruit;Bloemspruit
CPT|L|Cape Town International Airport|Cape Town|ZA|Kaapstad Internasionale Lughawe;DF Malan Airport
ELS|L|King Phalo Airport|East London|ZA|
GRJ|L|George Airport|George|ZA|P.W. Botha Airport
HDS|M|Eastgate Airport / Air Force Base Hoedspruit|Hoedspruit|ZA|Hoedspruit Airport;Hoedspruit Air Force Base
KIM|L|Kimberley Airport|Kimberley|ZA|
MQP|L|Kruger Mpumalanga International Airport|Mbombela|ZA|
HLA|L|Lanseria International Airport|Johannesburg|ZA|
DUR|L|King Shaka International Airport|Durban|ZA|La Mercy Airport
MGH|M|Margate Airport|Margate|ZA|
MBD|M|George Dick Montshioa Airport|Mafeking|ZA|Mafikeng;Mmabatho International
MZQ|M|Mkuze Airport|Mkuze|ZA|Mkuzi Airport;eMkhuze;uMkhuze;Mkhuze
JNB|L|O.R. Tambo International Airport|Johannesburg|ZA|Johannesburg International Airport
PLZ|L|Chief Dawid Stuurman International Airport|Gqeberha (Port Elizabeth)|ZA|H. F. Verwoerd Airport;Port Elizabeth International Airport;Walmer Airport
PHW|M|Hendrik Van Eck Airport|Phalaborwa|ZA|
PZB|M|Pietermaritzburg Airport|Pietermaritzburg|ZA|
PTG|L|Polokwane International Airport|Polokwane|ZA|AFB Pietersburg;Pietersburg International Airport;Gateway International Airport
RCB|M|Richards Bay Airport|Richards Bay|ZA|
SIS|M|Sishen Airport|Sishen|ZA|
SZK|M|Skukuza Airport|Skukuza|ZA|
UTN|M|Upington Airport|Upington|ZA|Pierre van Ryneveld
UTT|M|K. D. Matanzima Airport|Mthatha|ZA|Umtata
FRW|L|Phillip Gaonwe Matante International Airport|Francistown|BW|
BBK|L|Kasane International Airport|Kasane|BW|
MUB|L|Maun International Airport|Maun|BW|
GBE|L|Sir Seretse Khama International Airport|Gaborone|BW|
BZV|L|Maya-Maya International Airport|Brazzaville|CG|
PNR|L|Antonio Agostinho-Neto International Airport|Pointe Noire|CG|Pointe Noire
SHO|L|King Mswati III International Airport|Mpaka|SZ|Sikhuphe International Airport
BGF|L|Bangui M'Poko International Airport|Bangui|CF|
BSG|L|Bata International Airport|Bata|GQ|
GEM|M|President Obiang Nguema International Airport|Mengomeyén|GQ|
SSG|L|Malabo International Airport|Malabo|GQ|Fernando Poo
ASI|M|RAF Ascension Island|Cat Hill|SH|Wideawake Airfield;Ascension Island Auxiliary Field
HLE|M|Saint Helena International Airport|Jamestown|SH|
MRU|L|Sir Seewoosagur Ramgoolam International Airport|Plaine Magnien|MU|Plaisance International Airport
RRG|M|Sir Charles Gaetan Duval Airport|Port Mathurin|MU|Plaine Corail
DLA|L|Douala International Airport|Douala|CM|
MVR|M|Salak Airport|Maroua|CM|
NGE|M|N'Gaoundéré Airport|N'Gaoundéré|CM|Ngaoundere
GOU|L|Garoua International Airport|Garoua|CM|
NSI|L|Yaoundé Nsimalen International Airport|Yaoundé|CM|
LVI|L|Harry Mwanga Nkumbula International Airport|Livingstone|ZM|
LUN|L|Kenneth Kaunda International Airport|Lusaka|ZM|
MFU|L|Mfuwe International Airport|Mfuwe|ZM|
NLA|L|Simon Mwansa Kapwepwe International Airport|Ndola|ZM|
HAH|M|Prince Said Ibrahim International Airport|Moroni|KM|Hahaia
AJN|M|Ouani Airport|Ouani|KM|
DZA|L|Dzaoudzi Pamandzi International Airport|Dzaoudzi|YT|
RUN|L|Roland Garros Airport|Sainte-Marie|RE|Gillot Airport
ZSE|L|Saint-Pierre Pierrefonds Airport|Saint-Pierre|RE|Aéroport de Saint-Pierre - Pierrefonds
TNR|L|Ivato International Airport|Antananarivo|MG|
SMS|M|Sainte Marie Airport|Vohilava|MG|
TMM|L|Toamasina Ambalamanasy Airport|Toamasina|MG|
MOQ|M|Morondava Airport|Morondava|MG|
DIE|M|Arrachart Airport|Antisiranana|MG|Diego-Suárez
MJN|L|Amborovy Airport|Mahajanga|MG|Philibert Tsiranana Airport;Mahajanga
NOS|L|Nosy Be International Airport|Nosy Be|MG|Fascene Airport
BPY|M|Besalampy Airport|Besalampy|MG|
WMN|M|Maroantsetra Airport|Maroantsetra|MG|
SVB|M|Sambava Airport|Sambava|MG|
FTU|M|Tôlanaro Airport|Tôlanaro|MG|Tolagnaro Airport;Marillac Airport;Fort-Dauphin
MNJ|M|Mananjary Airport|Mananjary|MG|
TLE|M|Toliara Airport|Toliara|MG|
SSY|M|Mbanza Congo Airport|Mbanza Congo|AO|
NBJ|L|Dr. Antonio Agostinho Neto International Airport|Luanda (Ícolo e Bengo)|AO|Novo Aeroporto Internacional de Luanda
CAB|M|Cabinda Airport|Cabinda|AO|Maria Mambo Café
CBT|M|Catumbela Airport|Catumbela|AO|
DUE|M|Dundo Airport|Chitato|AO|
VPE|M|Ngjiva Pereira Airport|Ngiva|AO|Ngiva Airport;Ondjiva;11 de Novembro
NOV|M|Albano Machado Airport|Huambo|AO|Nova Lisboa Airport
MEG|M|Malanje Airport|Malanje|AO|
SPP|M|Menongue Airport|Menongue|AO|
MSZ|M|Welwitschia Mirabilis International Airport|Moçâmedes|AO|Moçâmedes;Namibe;Yuri Gagarin
GXG|M|Negage Airport|Negage|AO|
SZA|M|Soyo Airport|Soyo|AO|
SDD|M|Lubango Mukanka International Airport|Lubango|AO|
OYE|M|Oyem Airport|Oyem|GA|
POG|L|Port Gentil International Airport|Port Gentil|GA|
MKU|M|Makokou Airport|Makokou|GA|
LBV|L|Libreville Leon M'ba International Airport|Libreville|GA|
MVB|M|M'Vengue El Hadj Omar Bongo Ondimba International Airport|Franceville|GA|
PCP|M|Principe Airport|São Tomé & Príncipe|ST|
TMS|L|São Tomé International Airport|São Tomé|ST|
BEW|L|Beira International Airport|Beira|MZ|
VPY|M|Chimoio Airport|Chimoio|MZ|
INH|M|Inhambane Airport|Inhambane|MZ|
VXC|M|Lichinga Airport|Lichinga|MZ|
MPM|L|Maputo Airport|Maputo|MZ|
MNC|M|Nacala International Airport|Nacala|MZ|
APL|L|Nampula Airport|Nampula|MZ|
POL|M|Pemba Airport|Pemba|MZ|Porto Amelia
UEL|M|Quelimane Airport|Quelimane|MZ|
TET|L|Tete Airport|Tete|MZ|Chingozi Airport;Matundo Airport
VNX|M|Vilankulo Airport|Vilanculo|MZ|Vilanculos Airport
SEZ|L|Seychelles International Airport|Victoria|SC|Aéroport de la Pointe Larue;Point La Rue;Point Larue;Mahé Island
PRI|M|Praslin Island Airport|Praslin Island|SC|
NDJ|L|N'Djamena International Airport|N'Djamena|TD|Ndjamena Hassan Djamous
BUQ|L|Joshua Mqabuko Nkomo International Airport|Bulawayo|ZW|
VFA|L|Victoria Falls International Airport|Victoria Falls|ZW|
HRE|L|Robert Gabriel Mugabe International Airport|Harare|ZW|Harare
KAB|M|Kariba Airport|Kariba|ZW|
BLZ|L|Chileka International Airport|Blantyre|MW|
LLW|L|Kamuzu International Airport|Lumbadzi|MW|Lilongwe International
MSU|L|Moshoeshoe I International Airport|Maseru(Mazenod)|LS|Mazenod
MPA|M|Katima Mulilo Airport|Mpacha|NA|
LUD|M|Luderitz Airport|Luderitz|NA|
OND|M|Ondangwa Airport|Ondangwa|NA|
OMD|M|Oranjemund Airport|Oranjemund|NA|
NDU|M|Rundu Airport|Rundu|NA|
WVB|L|Walvis Bay International Airport|Walvis Bay(Rooikop)|NA|SAAFB Rooikop
ERS|M|Eros Airport|Windhoek|NA|
WDH|L|Hosea Kutako International Airport|Windhoek|NA|J.G. Strijdom Airport
FIH|L|Ndjili International Airport|Kinshasa|CD|
FDU|M|Bandundu Airport|Bandundu|CD|
KKW|M|Kikwit Airport|Kikwit|CD|
MDK|M|Mbandaka Airport|Mbandaka|CD|
BDT|M|Gbadolite Airport|Gbadolite|CD|Moanda
GMA|M|Gemena Airport|Gemena|CD|
FKI|L|Bangoka International Airport|Kisangani|CD|
IRP|M|Matari Airport|Isiro|CD|
BUX|M|Bunia Airport|Bunia|CD|
GOM|L|Goma International Airport|Goma|CD|
KND|M|Kindu Airport|Kindu|CD|
FBM|L|Lubumbashi International Airport|Lubumbashi|CD|Luano Airport
KWZ|M|Kolwezi Airport|Kolwezi|CD|
FMI|M|Kalemie Airport|Kalemie|CD|
KGA|M|Kananga Airport|Kananga|CD|
MJM|M|Mbuji Mayi Airport|Mbuji Mayi|CD|
BKO|L|Modibo Keita International Airport|Bamako|ML|Senou Airport
GAQ|M|Gao International Airport|Gao|ML|Korogoussou
KYS|M|Kayes Dag Dag Airport|Kayes|ML|
MZI|M|Mopti Airport|Sévaré|ML|Barbe Airport;Ambodédjo Airport
TOM|L|Tombouktou Airport|Timbuktu|ML|Timbuctoo Airport;Tombouctou Airport;Tumbutu Airport;Tombouktou Airport
BJL|L|Banjul International Airport|Banjul (Yundum)|GM|Yundum international Airport
FUE|L|Fuerteventura Airport|El Matorral|ES|
VDE|M|El Hierro Airport|El Hierro Island|ES|Hierro;El Hierro
SPC|M|La Palma Airport|Sta Cruz de la Palma, La Palma Island|ES|
LPA|L|Gran Canaria Airport|Gran Canaria Island|ES|Canary Islands;Las Palmas Airport;Gando Airport
ACE|L|César Manrique-Lanzarote Airport|San Bartolomé|ES|Arrecife Airport
TFS|L|Tenerife Sur Airport|Tenerife|ES|Reina Sofía;Tenerife South
TFN|L|Tenerife Norte-Ciudad de La Laguna Airport|Tenerife|ES|Canary Islands;Los Rodeos;Terenife
MLN|M|Melilla Airport|Melilla|ES|
FNA|L|Lungi International Airport|Freetown (Lungi-Town)|SL|
OXB|L|Osvaldo Vieira International Airport|Bissau|GW|
JJU|M|Qaqortoq Airport|Qaqortoq|GL|Qaqortoq
MLW|M|Spriggs Payne Airport|Monrovia|LR|
ROB|L|Roberts International Airport|Monrovia|LR|
AGA|L|Al Massira Airport|Agadir (Temsia)|MA|
TTA|M|Tan Tan Airport|Tan Tan|MA|Plage Blanche Airport
OZG|L|Zagora Airport|Zagora|MA|
UAR|M|Bouarfa Airport|Bouarfa|MA|
FEZ|L|Fes Saïss International Airport|Saïss|MA|
ERH|M|Moulay Ali Cherif Airport|Errachidia|MA|
OUD|L|Oujda Angads Airport|Ahl Angad|MA|Oujda Airfield
SMW|M|Smara Airport|Smara|EH|Semara;Semara Airport
BEM|L|Beni Mellal Airport|Oulad Yaich|MA|
RBA|L|Rabat-Salé Airport|Rabat|MA|
VIL|L|Dakhla Airport|Dakhla|EH|Villa Cisneros;Dajla;Oued Ed-Dahab
ESU|M|Essaouira-Mogador Airport|Essaouira|MA|
EUN|L|Laayoune Hassan I International Airport|El Aaiún|EH|Laâyoune
CMN|L|Mohammed V International Airport|Casablanca|MA|Casabianca;Nouasseur
NDR|L|Nador Al Aaroui International Airport|Al Aaroui|MA|Al Aroui International Airport;Arwi
RAK|L|Marrakesh Menara Airport|Marrakesh|MA|Marakesh;Marrakesh
OZZ|L|Ouarzazate International Airport|Ouarzazate|MA|
AHU|M|Cherif Al Idrissi Airport|Al Hoceima|MA|
TTU|L|Sania Ramel Airport|Tétouan|MA|Saniat R'mel;Saniet R'mel
TNG|L|Tangier Ibn Battuta Airport|Tangier|MA|Tanger-Boukhalef Airport;Aéroport de Tanger-Ibn Battouta
DSS|L|Blaise Diagne International Airport|Dakar|SN|diass airport
ZIG|M|Ziguinchor Airport|Ziguinchor|SN|Basse Casamance
CSK|M|Cap Skirring Airport|Cap Skirring|SN|
NKC|L|Nouakchott–Oumtounsy International Airport|Nouakchott|MR|Nouakchott;Oumtounsy
NDB|L|Nouadhibou International Airport|Nouadhibou|MR|
OUZ|M|Tazadit Airport|Zouérate|MR|
CKY|L|Ahmed Sékou Touré International Airport|Conakry|GN|Gbessia International Airport;Conakry International Airport
SID|L|Amílcar Cabral International Airport|Espargos|CV|Sal Island
BVC|L|Aristides Pereira International Airport|Rabil|CV|Boa Vista Island
MMO|M|Maio Airport|Vila do Maio|CV|Maio Island
RAI|L|Nelson Mandela International Airport|Praia|CV|Santiago Island
SNE|M|Preguiça Airport|Preguiça|CV|Sao Nicolau Island
VXE|L|Cesaria Evora International Airport|São Pedro|CV|São Vicente Island
ADD|L|Addis Ababa Bole International Airport|Addis Ababa|ET|Haile Selassie I;Bole International Airport
AMH|M|Arba Minch Airport|Arba Minch|ET|Gantar;Minghi
AXU|M|Axum Airport|Axum|ET|Aksum;Emperor Yohannes IV Airport
BJR|M|Bahir Dar Airport|Bahir Dar|ET|Dejazmach Belay Zeleke
DIR|L|Aba Tenna Dejazmach Yilma International Airport|Dire Dawa|ET|
GMB|M|Gambela Airport|Gambela|ET|Gambela National Park
GDQ|M|Gondar Airport|Azezo|ET|Atse Tewodros;Emperor Tewodros
GDE|M|Gode Airport|Gode|ET|Iddiole
JIJ|L|Gerad Wilwal International Airport|Jijiga|ET|Garaad Wiil-Waal
BCO|M|Jinka Airport|Jinka|ET|Baco Airport
JIM|M|Jimma Airport|Jimma|ET|
ABK|M|Kebri Dahar Airport|Kebri Dahar|ET|Kabri Dar
AWA|L|Hawassa International Airport|Hawassa|ET|Awasa
MQX|M|Mekele Alula Aba Nega Airport|Mekele|ET|
ASO|M|Asosa Airport|Asosa|ET|
BJM|L|Bujumbura Melchior Ndadaye International Airport|Bujumbura|BI|
GID|M|Gitega Airport|Gitega|BI|Kitega
BSA|L|Bender Qassim International Airport|Bosaso|SO|
HGA|L|Egal International Airport|Hargeisa|SO|Madaarka Caalamiga a ee Cigaal;مطار هرجيسا إيغال الدولية‎)
BBO|M|Berbera Airport|Berbera|SO|
MGQ|L|Aden Adde International Airport|Mogadishu|SO|
JIB|L|Djibouti-Ambouli Airport|Djibouti City|DJ|Camp Lemonnier
DBB|L|El Alamein International Airport|El Alamein|EG|Al Alamain;Al Alamayn;العلمين‎
AAC|L|El Arish International Airport|El Arish|EG|
ATZ|L|Asyut International Airport|Asyut|EG|Asyut
HBE|L|Alexandria International Airport|Alexandria|EG|
ABS|M|Abu Simbel Airport|Abu Simbel|EG|
CAI|L|Cairo International Airport|Cairo|EG|
CCE|M|Capital International Airport|New Cairo|EG|
HRG|L|Hurghada International Airport|Hurghada|EG|Al Ghardaqah;الغردقة
LXR|L|Luxor International Airport|Luxor|EG|
RMF|L|Marsa Alam International Airport|Marsa Alam|EG|marsa alam;marsa alam airport
MUH|L|Mersa Matruh International Airport|Marsa Matruh|EG|
PSD|L|Port Said International Airport|Port Said|EG|El Gamil
HMB|L|Suhaj International Airport|Suhaj|EG|Suhaj Mubarak International Airport;Sohag Intl
SSH|L|Sharm El Sheikh International Airport|Sharm El Sheikh|EG|
ASW|L|Aswan International Airport|Aswan|EG|aswan airport
SPX|L|Sphinx International Airport|Al Jiza|EG|الجيزة
TCP|M|Taba International Airport|Taba|EG|
ASM|M|Asmara International Airport|Asmara|ER|Yohannes International.
JUB|L|Juba International Airport|Juba|SS|
ASV|M|Amboseli Airport|Ol Tukai|KE|Maasai Amboseli Game Reserve
EDL|L|Eldoret International Airport|Eldoret|KE|
NBO|L|Jomo Kenyatta International Airport|Nairobi|KE|Jkia Airport;Embakasi Airport;Nairobi International Airport
KIS|L|Kisumu International Airport|Kisumu|KE|
LAU|M|Manda Airport|Lamu|KE|
MYD|M|Malindi International Airport|Malindi|KE|
MBA|L|Moi International Airport|Mombasa|KE|Mombasa;Port Reitz
MRE|M|Mara Serena Lodge Airstrip|Serena|KE|
NYK|M|Nanyuki Civil Airport|Gathiuru|KE|
WIL|M|Nairobi Wilson Airport|Nairobi|KE|
WJR|M|Wajir Airport|Wajir|KE|
AKF|M|Kufra Airport|Kufra|LY|
BEN|L|Benina International Airport|Benina|LY|Benghazi;Soluch Airfield
MJI|L|Mitiga International Airport|Tripoli|LY|Mellaha Army Airfield;Okba Ben Nafi Air Base;Wheelus Air Force Base
LAQ|L|Al Abraq International Airport|Al Albraq|LY|Al Bayda;Beida
SEB|M|Sabha Airport|Sabha|LY|Sebha
LTD|M|Ghadames Airport|Ghadames|LY|
KGL|L|Kigali International Airport|Kigali|RW|Gregoire Kayibanda International Airport;Kanombe International Airport
KME|M|Kamembe Airport|Kamembe|RW|
DOG|M|Dongola Airport|Dongola|SD|DOG Airport;مطار دنقلا
ELF|M|El Fasher Airport|El Fasher|SD|El Fashir Airport
KSL|M|Kassala Airport|Kassala|SD|
UYL|M|Nyala Airport|Nyala|SD|
EBD|M|El-Obeid Airport|El-Obeid|SD|Al-Ubayyid
PZU|L|Port Sudan New International Airport|Port Sudan|SD|
KRT|L|Khartoum International Airport|Khartoum|SD|
MAK|M|Malakal International Airport|Malakal|SS|
WUU|M|Wau Airport|Wau|SS|
ARK|M|Arusha Airport|Arusha|TZ|
DAR|L|Julius Nyerere International Airport|Dar es Salaam|TZ|Mwalimu Julius K. Nyerere;Dar es Salaam International Airport
DOD|M|Dodoma Airport|Dodoma|TZ|
MBI|M|Songwe Airport|Mbeya|TZ|
JRO|L|Kilimanjaro International Airport|Arusha|TZ|
MYW|M|Mtwara Airport|Mtwara|TZ|
MWZ|L|Mwanza International Airport|Mwanza|TZ|
TGT|M|Tanga Airport|Tanga|TZ|
ZNZ|L|Abeid Amani Karume International Airport|Zanzibar|TZ|Zanzibar Airport;Kiembi Samaki
RUA|M|Arua Airport|Arua|UG|
EBB|L|Entebbe International Airport|Entebbe|UG|
ULU|M|Gulu Airport|Gulu|UG|
SRT|M|Soroti Airport|Soroti|UG|
DHX|M|Dhoho International Airport|Kediri|ID|Dhoho
UGU|M|Bilorai Airport|Bilogai|ID|Zugapa;Bilogai-Sugapa
AYJ|M|Maharshi Valmiki International Airport|Faizabad|IN|Maharishi Valmiki International
AVR|M|Amravati  Airport|Amravati|IN|
SDW|M|Sindhudurg Airport|Chipi|IN|
NMI|L|Navi Mumbai International Airport|Navi Mumbai|IN|D. B. Patil;new airport
HGI|M|Itanagar Donyi Polo Hollongi Airport|Hollongi|IN|
DXN|L|Noida International Airport|Gautam Buddha Nagar|IN|
AHA|M|Maa Mahamaya Airport|Ambikapur|IN|Ambikapur;Darima
BLD|M|Boulder City Municipal Airport|Boulder City|US|
ABE|M|Lehigh Valley International Airport|Allentown/Bethlehem|US|Allentown–Bethlehem–Easton International Airport
ABI|M|Abilene Regional Airport|Abilene|US|
ABQ|L|Albuquerque International Sunport|Albuquerque|US|
ABR|M|Aberdeen Regional Airport|Aberdeen|US|
ABY|M|Southwest Georgia Regional Airport|Albany|US|
ACK|M|Nantucket Memorial Airport|Nantucket|US|
ACT|M|Waco Regional Airport|Waco|US|
ACV|M|California Redwood Coast-Humboldt County Airport|Arcata/Eureka|US|Arcata Airport;Arcata–Eureka Airport
ACY|M|Atlantic City International Airport|Atlantic City|US|
AEX|M|Alexandria International Airport|Alexandria|US|England Air Park;England Air Force Base
AGS|M|Augusta Regional At Bush Field|Augusta|US|
AIA|M|Alliance Municipal Airport|Alliance|US|
ALB|L|Albany International Airport|Albany|US|
ALO|M|Waterloo Regional Airport|Waterloo|US|
ALS|M|San Luis Valley Regional Airport/Bergman Field|Alamosa|US|
ALW|M|Walla Walla Regional Airport|Walla Walla|US|
AMA|M|Rick Husband Amarillo International Airport|Amarillo|US|
AOO|M|Altoona Blair County Airport|Altoona|US|
APF|M|Naples Municipal Airport|Naples|US|
APN|M|Alpena County Regional Airport|Alpena|US|
ART|M|Watertown International Airport|Watertown|US|
ASE|M|Aspen-Pitkin County Airport (Sardy Field)|Aspen|US|
ATL|L|Hartsfield Jackson Atlanta International Airport|Atlanta|US|
ATW|M|Appleton International Airport|Appleton|US|Outagamie County Regional Airport
ATY|M|Watertown Regional Airport|Watertown|US|
AUG|M|Augusta State Airport|Augusta|US|
AUS|L|Austin Bergstrom International Airport|Austin|US|Bergstrom AFB
AVL|M|Asheville Regional Airport|Asheville|US|
AVP|M|Wilkes-Barre/Scranton International Airport|Wilkes-Barre/Scranton|US|
AZO|M|Kalamazoo/Battle Creek International Airport|Kalamazoo|US|
BKG|M|Branson Airport|Branson|US|
BDL|L|Bradley International Airport|Hartford|US|Hartford
BED|M|Laurence G Hanscom Field|Bedford|US|Hanscom Air Force Base
BFD|M|Bradford Regional Airport|Bradford|US|
BFF|M|Western Neb. Rgnl/William B. Heilig Airport|Scottsbluff|US|William B. Heilig Field
BFI|M|King County International Airport - Boeing Field|Seattle|US|Boeing Field
BFL|M|Meadows Field|Bakersfield|US|
BGM|M|Greater Binghamton/Edwin A Link field|Binghamton|US|Broome County Airport;Edwin A Link Field
BGR|M|Bangor International Airport|Bangor|US|
BHB|M|Hancock County-Bar Harbor Airport|Bar Harbor|US|
BHM|L|Birmingham-Shuttlesworth International Airport|Birmingham|US|
BIH|M|Eastern Sierra Regional Airport|Bishop|US|
BIL|M|Billings Logan International Airport|Billings|US|
BIS|M|Bismarck Municipal Airport|Bismarck|US|Burleigh County Airport
BKW|M|Raleigh County Memorial Airport|Beaver|US|Beckley
BLI|M|Bellingham International Airport|Bellingham|US|
BLV|M|Scott AFB/Midamerica Airport|Belleville|US|Scott Air Force Base
BMI|M|Central Illinois Regional Airport at Bloomington-Normal|Bloomington/Normal|US|
BNA|L|Nashville International Airport|Nashville|US|
BOI|L|Boise Air Terminal/Gowen Field|Boise|US|Boise Air Terminal;Gowen Field
BOS|L|Boston Logan International Airport|Boston|US|General Edward Lawrence Logan International Airport
BPT|M|Jack Brooks Regional Airport|Beaumont/Port Arthur|US|Southeast Texas Regional
BQK|M|Brunswick Golden Isles Airport|Brunswick|US|Glynco Jetport
BRD|M|Brainerd Lakes Regional Airport|Brainerd|US|Crow Wing County Airport
BRL|M|Southeast Iowa Regional Airport|Burlington|US|
BRO|M|Brownsville South Padre Island International Airport|Brownsville|US|
BTM|M|Bert Mooney Airport|Butte|US|
BTR|M|Baton Rouge Metropolitan Airport|Baton Rouge|US|
BTV|M|Patrick Leahy Burlington International Airport|Burlington|US|
BUF|L|Buffalo Niagara International Airport|Buffalo|US|
BUR|L|Hollywood Burbank/Bob Hope Airport|Burbank|US|United Airport;Union Air Terminal;Lockheed Air Terminal;Burbank–Glendale–Pasadena
BWI|L|Baltimore/Washington International Thurgood Marshall Airport|Baltimore|US|Friendship International
BZN|M|Bozeman Yellowstone International Airport|Bozeman|US|Gallatin Field
CAE|M|Columbia Metropolitan Airport|Columbia|US|
CAK|M|Akron Canton Regional Airport|Akron|US|
CCR|M|Buchanan Field|Concord|US|
CDC|M|Cedar City Regional Airport|Cedar City|US|
CDR|M|Chadron Municipal Airport|Chadron|US|
CEC|M|Jack Mc Namara Field Airport|Crescent City|US|Jack McNamara Field
CEZ|M|Cortez Municipal Airport|Cortez|US|
CGI|M|Cape Girardeau Regional Airport|Cape Girardeau|US|
CHA|M|Chattanooga Metropolitan Airport (Lovell Field)|Chattanooga|US|
CHO|M|Charlottesville Albemarle Airport|Charlottesville|US|
CHS|L|Charleston International Airport|Charleston|US|Charleston Air Force Base
CID|M|The Eastern Iowa Airport|Cedar Rapids|US|Cedar Rapids Municipal
CIU|M|Chippewa County International Airport|Kincheloe|US|Sault Sainte Marie;Sault Ste Marie
CKB|M|North Central West Virginia Airport|Bridgeport|US|
CLE|L|Cleveland Hopkins International Airport|Cleveland|US|
CLL|M|Easterwood Field|College Station|US|
CLT|L|Charlotte Douglas International Airport|Charlotte|US|
CMH|L|John Glenn Columbus International Airport|Columbus|US|
CMI|M|University of Illinois Willard Airport|Savoy|US|Champaign;Urbana
CMX|M|Houghton County Memorial Airport|Hancock|US|
CNM|M|Cavern City Air Terminal|Carlsbad|US|
CNY|M|Canyonlands Regional Airport|Moab|US|
COD|M|Yellowstone Regional Airport|Cody|US|
COS|L|Colorado Springs Airport|Colorado Springs|US|Peterson SFB;Colorado Springs Airport
COU|M|Columbia Regional Airport|Columbia|US|
CPR|M|Casper-Natrona County International Airport|Casper|US|
CRP|M|Corpus Christi International Airport|Corpus Christi|US|
CLD|M|McClellan-Palomar Airport|Carlsbad|US|
CRW|M|Yeager Airport|Charleston|US|
CSG|M|Columbus Airport|Columbus|US|
CVG|L|Cincinnati Northern Kentucky International Airport|Cincinnati / Covington|US|
CVN|M|Clovis Municipal Airport|Clovis|US|
CWA|M|Central Wisconsin Airport|Mosinee|US|
CYS|M|Cheyenne Regional Jerry Olson Field|Cheyenne|US|
DAB|M|Daytona Beach International Airport|Daytona Beach|US|
DAL|L|Dallas Love Field|Dallas|US|
DAY|M|James M. Cox Dayton International Airport|Dayton|US|
DBQ|M|Dubuque Regional Airport|Dubuque|US|
DCA|L|Ronald Reagan Washington National Airport|Washington|US|
DDC|M|Dodge City Regional Airport|Dodge City|US|
DEC|M|Decatur Airport|Decatur|US|
DEN|L|Denver International Airport|Denver|US|
DFW|L|Dallas Fort Worth International Airport|Dallas-Fort Worth|US|
DHN|M|Dothan Regional Airport|Dothan|US|
DIK|M|Dickinson Theodore Roosevelt Regional Airport|Dickinson|US|
DLH|M|Duluth International Airport|Duluth|US|Duluth Air National Guard Base;Lakeside AFB
DOV|M|Dover Civil Air Terminal/Dover Air Force Base|Dover|US|Municipal Airport - Dover Airdrome;Dover Army Airbase;Dover Army Airfield
DRO|M|Durango La Plata County Airport|Durango|US|
DSM|L|Des Moines International Airport|Des Moines|US|
DSI|M|Destin Executive Airport|Destin|US|Destin-Fort Walton Beach Airport
DTW|L|Detroit Metropolitan Wayne County Airport|Detroit|US|Detroit Metro Airport
DUJ|M|DuBois Regional Airport|Dubois|US|DuBois Jefferson County
DVL|M|Devils Lake Regional Airport|Devils Lake|US|
EAR|M|Kearney Regional Airport|Kearney|US|
EAT|M|Pangborn Memorial Airport|Wenatchee|US|
EAU|M|Chippewa Valley Regional Airport|Eau Claire|US|
ECP|M|Northwest Florida Beaches International Airport|Panama City Beach|US|Northwest Florida Beaches International Airport
EGE|M|Eagle County Regional Airport|Eagle|US|
EKO|M|Elko Regional Airport|Elko|US|
ELD|M|South Arkansas Regional Airport at Goodwin Field|El Dorado|US|
ELM|M|Elmira Corning Regional Airport|Elmira/Corning|US|
ELP|L|El Paso International Airport|El Paso|US|
ERI|M|Erie International Tom Ridge Field|Erie|US|
ESC|M|Delta County Airport|Escanaba|US|
EUG|M|Eugene Airport|Eugene|US|Mahlon Sweet Field
EVV|M|Evansville Regional Airport|Evansville|US|
EWB|M|New Bedford Regional Airport|New Bedford|US|
EWN|M|Coastal Carolina Regional Airport|New Bern|US|
EWR|L|Newark Liberty International Airport|Newark|US|Manhattan;New York City
EYW|M|Key West International Airport|Key West|US|
FAR|M|Hector International Airport|Fargo|US|119th Wing;Happy Hooligans
FAT|L|Fresno Yosemite International Airport|Fresno|US|
FAY|M|Fayetteville Regional Airport - Grannis Field|Fayetteville|US|
FRD|M|Friday Harbor Airport|Friday Harbor|US|
FLG|M|Flagstaff Pulliam Airport|Flagstaff|US|
FLL|L|Fort Lauderdale Hollywood International Airport|Fort Lauderdale|US|South Florida
FLO|M|Florence Regional Airport|Florence|US|
FNT|M|Bishop International Airport|Flint|US|
FOD|M|Fort Dodge Regional Airport|Fort Dodge|US|
FSD|M|Sioux Falls Regional Airport|Sioux Falls|US|Joe Foss Field;Fighting Lobos;Sioux Falls Army Air Base;114th Fighter Wing;Sioux Falls Regional Airport
FSM|M|Fort Smith Regional Airport|Fort Smith|US|
FTW|M|Fort Worth Meacham International Airport|Fort Worth|US|
FWA|M|Fort Wayne International Airport|Fort Wayne|US|Baer Field
GCC|M|Northeast Wyoming Regional Airport|Gillette|US|Gillette Campbell County Airport
GCK|M|Garden City Regional Airport|Garden City|US|
GCN|M|Grand Canyon National Park Airport|Grand Canyon - Tusayan|US|
GDV|M|Dawson Community Airport|Glendive|US|
GEG|L|Spokane International Airport|Spokane|US|
GFK|M|Grand Forks International Airport|Grand Forks|US|
GGG|M|East Texas Regional Airport|Longview|US|
GGW|M|Glasgow Valley County Airport Wokal Field|Glasgow|US|Glascow / Valley County;Glasgow Army Airfield;Wokal Field Glasgow International;Glasgow Satellite Airfield
GJT|M|Grand Junction Regional Airport|Grand Junction|US|
GLH|M|Mid Delta Regional Airport|Greenville|US|
GNV|M|Gainesville Regional Airport|Gainesville|US|
FCA|M|Glacier Park International Airport|Kalispell|US|Formerly KFCA
GPT|M|Gulfport Biloxi International Airport|Gulfport|US|
GRB|M|Austin Straubel International Airport|Green Bay|US|
GRI|M|Central Nebraska Regional Airport|Grand Island|US|
GRK|M|Killeen Regional Airport / Robert Gray Army Airfield|Fort Cavazos|US|Gray;Fort Hood;Robert Gray Army Airfield;Killeen/Fort Hood Regional
GRR|L|Gerald R. Ford International Airport|Grand Rapids|US|
GSO|L|Piedmont Triad International Airport|Greensboro|US|
GSP|M|Greenville-Spartanburg International Airport|Greenville/Greer/Spartanburg|US|Roger Milliken Field
GTF|M|Great Falls International Airport|Great Falls|US|
GTR|M|Golden Triangle Regional Airport|Columbus/W Point/Starkville|US|
GUC|M|Gunnison Crested Butte Regional Airport|Gunnison|US|
GUP|M|Gallup Municipal Airport|Gallup|US|
GYY|M|Gary/Chicago International Airport|Gary|US|East Chicago
DSY|L|Dara Sakor International Airport|Ta Noun|KH|Krong Khemara Phoumin;អាកាសយានដ្ឋានអន្តរជាតិតារាសាគរ
KTI|L|Techo International Airport|Phnom Penh (Boeng Khyang)|KH|
HDN|M|Yampa Valley Airport|Hayden|US|
HGR|M|Hagerstown Regional Richard A Henson Field|Hagerstown|US|
HHR|M|Jack Northrop Field Hawthorne Municipal Airport|Hawthorne|US|
HIB|M|Range Regional Airport|Hibbing|US|Chisholm Hibbing Airport
HII|M|Lake Havasu City Airport|Lake Havasu City|US|
HLN|M|Helena Regional Airport|Helena|US|
HOB|M|Lea County Regional Airport|Hobbs|US|
HOT|M|Memorial Field Airport|Hot Springs|US|
HOU|L|William P. Hobby Airport|Houston|US|
HPN|M|Westchester County Airport|White Plains|US|Manhattan;New York City
HRL|M|Valley International Airport|Harlingen|US|
HRO|M|Boone County Airport|Harrison|US|
HSV|M|Huntsville International Airport|Huntsville|US|Carl T. Jones Field
HTS|M|Tri-State Airport / Milton J. Ferguson Field|Huntington|US|
HVN|M|Tweed New Haven Airport|New Haven|US|
HVR|M|Havre City County Airport|Havre|US|
HHH|M|Hilton Head Airport|Hilton Head Island|US|
HYA|M|Cape Cod Gateway Airport|Hyannis|US|Barnstable;Boardman Polando
HYS|M|Hays Regional Airport|Hays|US|
IAD|L|Washington Dulles International Airport|Dulles|US|
IAG|M|Niagara Falls International Airport|Niagara Falls|US|
IAH|L|George Bush Intercontinental Airport|Houston|US|
ICT|M|Wichita Dwight D. Eisenhower National Airport|Wichita|US|Mid-Continent Airport
IDA|M|Idaho Falls Regional Airport|Idaho Falls|US|Fanning Field
ILG|M|Wilmington Airport|Wilmington|US|New Castle
ILM|M|Wilmington International Airport|Wilmington|US|
IMT|M|Ford Airport|Kingsford|US|Iron Mountain
IND|L|Indianapolis International Airport|Indianapolis|US|
INL|M|Falls International Airport|International Falls|US|
IPL|M|Imperial County Airport|Imperial|US|
IPT|M|Williamsport Regional Airport|Williamsport|US|
IRK|M|Kirksville Regional Airport|Kirksville|US|
ISP|M|Long Island MacArthur Airport|Islip|US|Islip Airport
ITH|M|Ithaca Tompkins Regional Airport|Ithaca|US|
AZA|M|Mesa Gateway Airport|Mesa|US|Higley Field;Phoenix-Mesa Gateway Airport;Williams Air Force Base;Williams Gateway Airport
JAC|M|Jackson Hole Airport|Jackson|US|
JAN|M|Jackson-Medgar Wiley Evers International Airport|Jackson|US|
JAX|L|Jacksonville International Airport|Jacksonville|US|
JBR|M|Jonesboro Municipal Airport|Jonesboro|US|
JFK|L|John F. Kennedy International Airport|New York|US|Manhattan;New York City;Idlewild;ジョン・F・ケネディ国際空港;JFK空港
JLN|M|Joplin Regional Airport|Joplin|US|
JMS|M|Jamestown Regional Airport|Jamestown|US|
USA|M|Concord-Padgett Regional Airport|Concord|US|"NASCAR's Airport"
JST|M|John Murtha Johnstown Cambria County Airport|Johnstown|US|
LAF|M|Purdue University Airport|West Lafayette|US|
LAL|M|Lakeland Linder International Airport|Lakeland|US|
LAN|M|Capital Region International Airport|Lansing|US|Lansing Capital City;Capital City
LAR|M|Laramie Regional Airport|Laramie|US|
LAS|L|Harry Reid International Airport|Las Vegas|US|McCarran International Airport
LAW|M|Lawton Fort Sill Regional Airport|Lawton|US|
LAX|L|Los Angeles International Airport|Los Angeles|US|Tom Bradley;ロサンゼルス国際空港
LBB|M|Lubbock Preston Smith International Airport|Lubbock|US|
LBE|M|Arnold Palmer Regional Airport|Latrobe|US|
LBF|M|North Platte Regional Airport Lee Bird Field|North Platte|US|
LBL|M|Liberal Mid-America Regional Airport|Liberal|US|
LCH|M|Lake Charles Regional Airport|Lake Charles|US|
LCK|M|Rickenbacker International Airport|Columbus|US|Lockbourne Army Air Field
LEB|M|Lebanon Municipal Airport|Lebanon|US|
LEX|M|Blue Grass Airport|Lexington|US|
LFT|M|Lafayette Regional Airport|Lafayette|US|
LGA|L|LaGuardia Airport|New York|US|Manhattan;New York City;Glenn H. Curtiss Airport;North Beach Airport;La Guardia
LGB|L|Long Beach International Airport|Long Beach|US|Daugherty Field
LIT|M|Bill & Hillary Clinton National Airport/Adams Field|Little Rock|US|
LNK|M|Lincoln Airport|Lincoln|US|Lincoln Army Air Field;Lincoln Air Force Base;155th Air Refueling Wing;Lincoln Municpal
LNS|M|Lancaster Airport|Lancaster|US|
LRD|M|Laredo International Airport|Laredo|US|
LRU|M|Las Cruces International Airport|Las Cruces|US|
LSE|M|La Crosse Regional Airport|La Crosse|US|airport;regional
LUK|M|Cincinnati Municipal Airport Lunken Field|Cincinnati|US|
LWB|M|Greenbrier Valley Airport|Lewisburg|US|
LWS|M|Lewiston Nez Perce County Airport|Lewiston|US|
LYH|M|Lynchburg Regional Airport - Preston Glenn Field|Lynchburg|US|
MAF|M|Midland International Air and Space Port|Midland|US|Midland International Airport
MBS|M|MBS International Airport|Freeland|US|Tri City Airport;Midland;Bay City;Saginaw
MCE|M|Merced Regional Macready Field|Merced|US|
MCI|L|Kansas City International Airport|Kansas City|US|
MCK|M|McCook Ben Nelson Regional Airport|McCook|US|
MCN|M|Middle Georgia Regional Airport|Macon|US|
MCO|L|Orlando International Airport|Orlando|US|Disney World;Epcot Center
MCW|M|Mason City Municipal Airport|Mason City|US|
MDT|M|Harrisburg International Airport|Harrisburg|US|Harrisburg;Lancaster;York;Middletown
MDW|L|Chicago Midway International Airport|Chicago|US|
MEI|M|Key Field / Meridian Regional Airport|Meridian|US|
MEM|L|Frederick W. Smith International Airport|Memphis|US|
MFE|M|McAllen Miller International Airport|McAllen|US|
MFR|M|Rogue Valley International-Medford Airport|Medford|US|
MGC|M|Michigan City Municipal Airport|Michigan City|US|Phillips Field
MGM|M|Montgomery Regional (Dannelly Field) Airport|Montgomery|US|
MGW|M|Morgantown Municipal Airport Walter L. (Bill) Hart Field|Morgantown|US|
MHK|M|Manhattan Regional Airport|Manhattan|US|
MHT|M|Manchester-Boston Regional Airport|Manchester|US|Manchester Airport
MIA|L|Miami International Airport|Miami|US|South Florida;Wilcox Field;Pan American Field
MKE|L|General Mitchell International Airport|Milwaukee|US|
MKG|M|Muskegon County Airport|Muskegon|US|
MKL|M|McKellar-Sipes Regional Airport|Jackson|US|
MLB|M|Melbourne Orlando International Airport|Melbourne|US|
MLI|M|Quad City International Airport|Moline|US|
MLU|M|Monroe Regional Airport|Monroe|US|
MMH|M|Mammoth Yosemite Airport|Mammoth Lakes|US|
MOB|M|Mobile Regional Airport|Mobile|US|
MOT|M|Minot International Airport|Minot|US|
MRY|M|Monterey Regional Airport|Monterey|US|Monterey Peninsula Airport
MSL|M|Northwest Alabama Regional Airport|Muscle Shoals|US|
MSN|M|Dane County Regional Truax Field|Madison|US|
MSO|M|Missoula Montana Airport|Missoula|US|
MSP|L|Minneapolis–Saint Paul International Airport / Wold–Chamberlain Field|Minneapolis|US|
MSS|M|Massena International Airport Richards Field|Massena|US|
MSY|L|Louis Armstrong New Orleans International Airport|New Orleans|US|
MTJ|M|Montrose Regional Airport|Montrose|US|
MWA|M|Veterans Airport of Southern Illinois|Marion|US|Williamson County Regional Airport
MWL|M|Mineral Wells Regional Airport|Mineral Wells|US|Fort Wolters AAF.
MYL|M|McCall Municipal Airport|McCall|US|
MYR|L|Myrtle Beach International Airport|Myrtle Beach|US|
YUM|M|Yuma International Airport / Marine Corps Air Station Yuma|Yuma|US|Yuma MCAS;Yuma Marine Corps Air Station;Formerly KYUM
OAJ|M|Albert J Ellis Airport|Richlands|US|
OAK|L|Oakland San Francisco Bay Airport|Oakland|US|Metro Oakland International
OGD|M|Ogden Hinckley Airport|Ogden|US|
OGS|M|Ogdensburg International Airport|Ogdensburg|US|
OKC|L|OKC Will Rogers World Airport|Oklahoma City|US|
OLF|M|L M Clayton Airport|Wolf Point|US|
OLM|M|Olympia Regional Airport|Olympia|US|
OMA|L|Eppley Airfield|Omaha|US|
ONT|L|Ontario International Airport|Ontario|US|
OPF|M|Miami-Opa Locka Executive Airport|Miami|US|
ORD|L|Chicago O'Hare International Airport|Chicago|US|Orchard Place
ORF|L|Norfolk International Airport|Norfolk|US|
ORH|M|Worcester Regional Airport|Worcester|US|
ESD|M|Orcas Island Airport|Eastsound|US|
OTH|M|Southwest Oregon Regional Airport|North Bend|US|
OWB|M|Owensboro Daviess County Airport|Owensboro|US|
OCE|M|Ocean City Municipal Airport|Ocean City|US|
PAE|M|Seattle Paine Field International Airport|Everett|US|Snohomish County;Snohomish County Airport;Paine Field
PAH|M|Barkley Regional Airport|Paducah|US|
PBG|M|Plattsburgh International Airport|Plattsburgh|US|Plattsburgh Air Force Base
DJT|L|President Donald J. Trump International Airport|West Palm Beach|US|South Florida
PDK|M|DeKalb Peachtree Airport|Atlanta|US|
PDT|M|Eastern Oregon Regional Airport at Pendleton|Pendleton|US|
PDX|L|Portland International Airport|Portland|US|
PGA|M|Page Municipal Airport|Page|US|
PGD|M|Punta Gorda Airport|Punta Gorda|US|Charlotte County;Punta Gorda AAF
PGV|M|Pitt-Greenville Airport|Greenville|US|
PHF|M|Newport News Williamsburg International Airport|Newport News|US|
PHL|L|Philadelphia International Airport|Philadelphia|US|
PHX|L|Phoenix Sky Harbor International Airport|Phoenix|US|
PIA|M|General Wayne A. Downing Peoria International Airport|Peoria|US|Peoria International Airport
PIB|M|Hattiesburg Laurel Regional Airport|Moselle|US|
PIE|L|St. Petersburg Clearwater International Airport|Pinellas Park|US|
PIH|M|Pocatello Regional Airport|Pocatello|US|
PIR|M|Pierre Regional Airport|Pierre|US|
PIT|L|Pittsburgh International Airport|Pittsburgh|US|
PKB|M|Mid Ohio Valley Regional Airport|Parkersburg (Williamstown)|US|
PLN|M|Pellston Regional Airport of Emmet County Airport|Pellston|US|
PNS|L|Pensacola International Airport|Pensacola|US|
PQI|M|Presque Isle International Airport|Presque Isle|US|Northern Maine Regional
PRC|M|Prescott Regional Airport - Ernest A. Love Field|Prescott|US|
PSC|M|Tri Cities Airport|Pasco|US|
PSM|M|Portsmouth International Airport at Pease|Portsmouth|US|
PSP|L|Palm Springs International Airport|Palm Springs|US|Palm Springs Air Base
PUB|M|Pueblo Memorial Airport|Pueblo|US|
PUW|M|Pullman-Moscow Regional Airport|Pullman|US|
PVD|L|Rhode Island T. F. Green International Airport|Providence/Warwick|US|
PVU|M|Provo Municipal Airport|Provo|US|
PWM|L|Portland International Jetport|Portland|US|
RAP|M|Rapid City Regional Airport|Rapid City|US|
RDD|M|Redding Municipal Airport|Redding|US|
RDM|M|Roberts Field|Redmond|US|
RDU|L|Raleigh-Durham International Airport|Raleigh/Durham|US|
RFD|M|Chicago Rockford International Airport|Chicago/Rockford|US|
RHI|M|Rhinelander Oneida County Airport|Rhinelander|US|
RIC|L|Richmond International Airport|Richmond|US|
RIW|M|Central Wyoming Regional Airport|Riverton|US|
RKD|M|Knox County Regional Airport|Rockland|US|
RKS|M|Southwest Wyoming Regional Airport|Rock Springs|US|Rock Springs Sweetwater County
RNO|L|Reno Tahoe International Airport|Reno|US|
ROA|M|Roanoke–Blacksburg Regional Airport|Roanoke|US|Woodrum Field
ROC|L|Frederick Douglass Greater Rochester International Airport|Rochester|US|
ROW|M|Roswell Air Center Airport|Roswell|US|Roswell Army Air Field;Walker Air Force Base
RST|M|Rochester International Airport|Rochester|US|
RSW|L|Southwest Florida International Airport|Fort Myers|US|
RUT|M|Rutland - Southern Vermont Regional Airport|Rutland|US|
SAF|M|Santa Fe Municipal Airport|Santa Fe|US|
SAN|L|San Diego International Airport|San Diego|US|Lindbergh Field
SAT|L|San Antonio International Airport|San Antonio|US|
SAV|L|Savannah Hilton Head International Airport|Savannah|US|
MQT|M|Marquette Sawyer Regional Airport|Gwinn|US|
SBA|M|Santa Barbara Municipal Airport|Santa Barbara|US|
SBD|L|San Bernardino International Airport|San Bernardino|US|Norton AFB;San Bernardino Air Depot
SBN|M|South Bend International Airport|South Bend|US|
SBP|M|San Luis County Regional Airport|San Luis Obispo|US|SLO Airport
SBY|M|Salisbury Ocean City Wicomico Regional Airport|Salisbury|US|
SCK|M|Stockton Metropolitan Airport|Stockton|US|
SDF|L|Louisville Muhammad Ali International Airport|Louisville|US|Louisville International;Standiford Field
SDY|M|Sidney - Richland Regional Airport|Sidney|US|
SEA|L|Seattle–Tacoma International Airport|Seattle|US|Sea-Tac Airport;SeaTac Airport
SFB|L|Orlando Sanford International Airport|Orlando|US|
SFO|L|San Francisco International Airport|San Francisco|US|サンフランシスコ国際空港
SGF|M|Springfield Branson National Airport|Springfield|US|
UST|M|Northeast Florida Regional Airport|St Augustine|US|St Augustine Airport;NAAS St. Augustine
SGU|M|St George Regional Airport|St George|US|
SHD|M|Shenandoah Valley Regional Airport|Weyers Cave|US|Harrisonburg;Staunton;Waynesboro
SHR|M|Sheridan County Airport|Sheridan|US|
SHV|M|Shreveport Regional Airport|Shreveport|US|
SJC|L|Mineta San Jose International Airport|San Jose|US|
SJT|M|San Angelo Regional Mathis Field|San Angelo|US|
TSM|M|Taos Regional Airport|Taos|US|
SLC|L|Salt Lake City International Airport|Salt Lake City|US|
SLE|M|Salem-Willamette Valley Airport/McNary Field|Salem|US|
SLK|M|Adirondack Regional Airport|Saranac Lake|US|
SLN|M|Salina Municipal Airport|Salina|US|
SMF|L|Sacramento International Airport|Sacramento|US|
SMN|M|Lemhi County Airport|Salmon|US|
SMX|M|Santa Maria Public Airport Captain G Allan Hancock Field|Santa Maria|US|
SNA|L|John Wayne Orange County International Airport|Santa Ana|US|Disney;Disneyland;Orange County
SOW|M|Show Low Regional Airport|Show Low|US|
SPI|M|Abraham Lincoln Capital Airport|Springfield|US|
SPS|M|Wichita Falls Municipal Airport / Sheppard Air Force Base|Wichita Falls|US|Sheppard Air Force Base
SQL|M|San Carlos Airport|San Carlos|US|San Carlos-Belmont Airport;San Mateo Country Airport
SRQ|L|Sarasota Bradenton International Airport|Sarasota/Bradenton|US|
STC|M|Saint Cloud Regional Airport|Saint Cloud|US|
STL|L|St. Louis Lambert International Airport|St Louis|US|Lambert St Louis
STS|M|Charles M. Schulz Sonoma County Airport|Santa Rosa|US|
SUN|M|Friedman Memorial Airport|Hailey|US|
SUX|M|Sioux Gateway Airport / Brigadier General Bud Day Field|Sioux City|US|Col. Bud Day;Sioux City AB;Sioux City AAB
SVC|M|Grant County Airport|Silver City|US|
SWF|M|New York Stewart International Airport|Newburgh|US|
SWO|M|Stillwater Regional Airport|Stillwater|US|
SYR|L|Syracuse Hancock International Airport|Syracuse|US|
TBN|M|Waynesville-St. Robert Regional Airport-Forney Field|Fort Leonard Wood|US|
TEB|M|Teterboro Airport|Teterboro|US|Manhattan;New York City
TEX|M|Telluride Regional Airport|Telluride|US|
TIW|M|Tacoma Narrows Airport|Tacoma|US|
TLH|M|Tallahassee International Airport|Tallahassee|US|
TOL|M|Eugene F. Kranz Toledo Express Airport|Toledo|US|
TPA|L|Tampa International Airport|Tampa|US|
TRI|M|Tri-Cities Regional TN/VA Airport|Blountville|US|
TKF|M|Truckee Tahoe Airport|Truckee|US|
TTN|M|Trenton Mercer Airport|Ewing Township|US|
TUL|L|Tulsa International Airport|Tulsa|US|
TUP|M|Tupelo Regional Airport|Tupelo|US|
TUS|L|Tucson International Airport|Tucson|US|Morris Air National Guard Base
TVC|M|Cherry Capital Airport|Traverse City|US|
TVF|M|Thief River Falls Regional Airport|Thief River Falls|US|
TWF|M|Joslin Field Magic Valley Regional Airport|Twin Falls|US|
TXK|M|Texarkana Regional Airport (Webb Field)|Texarkana|US|
TYR|M|Tyler Pounds Regional Airport|Tyler|US|
TYS|L|McGhee Tyson Airport|Knoxville/Maryville|US|Knoxville
UIN|M|Quincy Regional Airport Baldwin Field|Quincy|US|
SCE|M|State College Regional Airport|State College|US|University Park
NPT|M|Newport State Airport|Newport|US|
VCT|M|Victoria Regional Airport|Victoria|US|
VEL|M|Vernal Regional Airport|Vernal|US|
VLD|M|Valdosta Regional Airport|Valdosta|US|
VPS|M|Destin-Fort Walton Beach Airport|Valparaiso|US|Eglin AFB
VRB|M|Vero Beach Regional Airport|Vero Beach|US|Vero Beach Municipal
WST|M|Westerly State Airport|Westerly|US|
WYS|M|Yellowstone Airport|West Yellowstone|US|
XNA|M|Northwest Arkansas National Airport|Fayetteville/Springdale/Rogers|US|Bentonville;Rogers
XWA|M|Williston Basin International Airport|Williston|US|
YKM|M|Yakima Air Terminal McAllister Field|Yakima|US|
BOR|M|Bokeo International Airport|Ton Phueng|LA|
TIA|L|Tirana International Airport Mother Teresa|Rinas|AL|Rinas International Airport;Aeroporti Nënë Tereza
BOJ|L|Burgas Airport|Burgas|BG|Bourgas
PDV|L|Plovdiv International Airport|Plovdiv|BG|
SOF|L|Sofia Airport|Sofia|BG|Sofia International Airport;Vrazhdebna Air Base
VAR|L|Varna Airport|Varna|BG|Aksakovo
ECN|L|Ercan International Airport|Tymbou (Kirklar)|CY|Tymvou;Nicosia;Lefkoşa
LCA|L|Larnaca International Airport|Larnaca|CY|Διεθνές Aεροδρόμιο Λάρνακας
PFO|L|Paphos International Airport|Paphos|CY|Pafos;Mandria;Kouklia;Διεθνής Αερολιμένας Πάφου;Pafos International Airport
DBV|L|Dubrovnik Ruđer Bošković Airport|Dubrovnik|HR|Močići Airport;Zračna luka Ruđer Bošković Dubrovnik
OSI|M|Osijek Airport|Osijek(Klisa)|HR|Klisa
PUY|L|Pula Airport|Pula|HR|
RJK|L|Rijeka Airport|Rijeka(Omišalj)|HR|Reka;Rika;Fiume;Omišalj
BWK|M|Brač Airport|Gornji Humac|HR|Bol Airport
SPU|L|Split Saint Jerome Airport|Split|HR|
ZAG|L|Zagreb Franjo Tuđman International Airport|Velika Gorica|HR|Pleso
ZAD|L|Zadar Airport|Zadar|HR|
ALC|L|Alicante-Elche Miguel Hernández Airport|Alicante|ES|
LEI|M|Almería Airport|Almería|ES|
OVD|L|Asturias Airport|Ranón|ES|
ODB|M|Córdoba Airport|Córdoba|ES|
BIO|L|Bilbao Airport|Bilbao|ES|
BCN|L|Josep Tarradellas Barcelona-El Prat Airport|Barcelona|ES|El Prat Airport;Barcelona International;Josep Tarradellas Barcelona-El Prat Airport
BJZ|M|Badajoz Airport|Badajoz|ES|Talavera La Real Airport
CDT|M|Castellón-Costa Azahar Airport|Castellón de la Plana|ES|
LCG|M|A Coruña Airport|Culleredo|ES|The Groyne;La Coruña
ILD|M|Lleida-Alguaire Airport|Lleida|ES|
GRO|L|Girona-Costa Brava Airport|Girona|ES|Girona;Costa Brava;Girona-Costa Brava
GRX|M|F.G.L. Airport Granada-Jaén Airport|Granada|ES|
IBZ|L|Ibiza Airport|Ibiza (Eivissa)|ES|
XRY|M|Jerez Airport|Jerez de la Frontera|ES|
LEN|M|León Airport|La Virgen del Camino|ES|
RJL|M|Logroño-Agoncillo Airport|Logroño|ES|
MAD|L|Adolfo Suárez Madrid–Barajas Airport|Madrid|ES|Leganés;Madrid Barajas International Airport
AGP|L|Málaga-Costa del Sol Airport|Málaga|ES|Costa del Sol;Malaga
MAH|L|Menorca Airport|Mahón (Maó)|ES|Menorca
RMU|L|Region of Murcia International Airport|Corvera|ES|
PMI|L|Palma de Mallorca Airport|Palma de Mallorca|ES|Son Sant Joan Airport
PNA|M|Pamplona Airport|Pamplona|ES|
REU|L|Reus Airport|Reus|ES|
SLM|M|Salamanca Airport|Salamanca|ES|
EAS|M|San Sebastián Airport|Hondarribia|ES|
SCQ|L|Santiago-Rosalía de Castro Airport|Santiago de Compostela|ES|
LEU|M|Pirineus - la Seu d'Urgel Airport|La Seu d'Urgell Pyrenees and Andorra|ES|Montferrer;Castellbò
VLC|L|Valencia Airport|Valencia|ES|
VLL|M|Valladolid Airport|Valladolid|ES|
VIT|M|Vitoria Airport|Alava|ES|Vitoria;Foronda
VGO|M|Vigo Airport|Vigo|ES|
SDR|M|Seve Ballesteros-Santander Airport|Santander|ES|
ZAZ|L|Zaragoza Airport|Zaragoza|ES|Zaragoza Air Base
SVQ|L|Seville Airport|Seville|ES|Sevilla;Sevilla Airport
BOD|L|Bordeaux–Mérignac Airport|Bordeaux|FR|
EGC|M|Bergerac Dordogne-Périgord airport|Bergerac|FR|
LRH|M|La Rochelle Île de Ré Airport|La Rochelle|FR|Laleu Airport
PIS|M|Poitiers-Biard Airport|Poitiers/Biard|FR|
LIG|M|Limoges Airport|Limoges/Bellegarde|FR|
TLS|L|Toulouse-Blagnac Airport|Toulouse/Blagnac|FR|Airbus
PUF|M|Pau Pyrénées Airport|Pau/Pyrénées (Uzein)|FR|
LDE|M|Tarbes-Lourdes-Pyrénées Airport|Tarbes/Lourdes/Pyrénées|FR|
BIQ|M|Biarritz Pays Basque airport|Biarritz|FR|
DCM|M|Castres Mazamet Airport|Castres|FR|
RDZ|M|Rodez–Aveyron Airport|Rodez/Marcillac|FR|
DLE|M|Dole Tavaux Airport|Dole|FR|Dole-Tavaux
ETZ|M|Metz-Nancy-Lorraine Airport|Goin|FR|
BIA|L|Bastia-Poretta International airport|Bastia|FR|
CLY|M|Calvi Sainte Catherine Airport|Calvi|FR|
FSC|L|Figari Sud-Corse Airport|Figari|FR|
AJA|M|Ajaccio Napoléon Bonaparte airport|Ajaccio|FR|
CMF|M|Chambéry Aix les Bains airport|Chambéry|FR|
CFE|L|Clermont-Ferrand Auvergne airport|Clermont-Ferrand|FR|
LYS|L|Lyon Saint-Exupéry Airport|Colombier-Saugnieu, Rhône|FR|Lyon;Saint-Exupéry;Satolas
NCY|M|Annecy Meythet airport|Annecy|FR|Annecy-Meythet
GNB|M|Grenoble Alpes Isère Airport|Grenoble|FR|
AUR|M|Aurillac airport|Aurillac|FR|
CCF|M|Carcassonne Salvaza Airport|Carcassonne|FR|
MRS|L|Marseille Provence Airport|Marignane, Bouches-du-Rhône|FR|
NCE|L|Nice-Côte d'Azur Airport|Nice, Alpes-Maritimes|FR|
PGF|M|Perpignan-Rivesaltes (Llabanère) Airport|Perpignan/Rivesaltes|FR|
MPL|L|Montpellier-Méditerranée Airport|Montpellier/Méditerranée|FR|
BZR|M|Béziers Vias airport|Béziers|FR|
AVN|M|Avignon Caumont airport|Avignon|FR|
BVA|L|Beauvais-Tillé airport|Beauvais|FR|Beauvais-Tillé
XCR|M|Chalons Vatry airport|Chalons en Champagne|FR|Paris-Châlons;Paris-Vatry;Paris-Vatry (Disney);Vatry Europort
TUF|M|Tours Val de Loire Airport|Tours, Indre-et-Loire|FR|Aéroport Tours-Val de Loire;Loire Valley
CDG|L|Charles de Gaulle International Airport|Paris (Roissy-en-France, Val-d'Oise)|FR|Aéroport Roissy-Charles de Gaulle;Roissy Airport;シャルル・ド・ゴール空港;シャルルドゴール
ORY|L|Paris-Orly Airport|Paris (Orly, Val-de-Marne)|FR|
LIL|L|Lille Airport|Lesquin|FR|Aéroport de Lille. Lille-Lesquin Airport
BES|L|Brest Bretagne airport|Brest|FR|
DOL|M|Deauville Normandie airport|Deauville|FR|Deauville-Saint Gatien
CFR|M|Caen Carpiquet airport|Caen|FR|
RNS|M|Rennes-Saint-Jacques Airport|Saint-Jacques-de-la-Lande, Ille-et-Vilaine|FR|Rennes Bretagne
NTE|L|Nantes Atlantique Airport|Nantes|FR|
BSL|L|EuroAirport Basel–Mulhouse–Freiburg|Bâle / Mulhouse|FR|Bâle;Basle
BVE|M|Brive Souillac airport|Brive|FR|Vallee de la Dordogne;Brive-la-Gaillarde
SXB|L|Strasbourg Airport|Strasbourg|FR|BA 124
TLN|M|Toulon-Hyères Airport|Hyères, Var|FR|La Palyvestre;Toulon
FNI|M|Nîmes-Arles-Camargue Airport|Nîmes/Garons|FR|
FSP|M|Saint-Pierre Pointe-Blanche Airport|Saint-Pierre|PM|
AXD|M|Alexandroupoli Democritus Airport|Alexandroupolis|GR|
ATH|L|Athens Eleftherios Venizelos International Airport|Spata-Artemida|GR|
VOL|M|Nea Anchialos National Airport|Nea Anchialos|GR|Volos Central Greece Airport;Volos Nea Anchialos Airport of Central Greece
JKH|M|Chios Island National Airport|Chios Island|GR|
IOA|M|Ioannina King Pyrrhus National Airport|Ioannina|GR|
HER|L|Heraklion International Nikos Kazantzakis Airport|Heraklion|GR|Crete Island
EFL|L|Kefalonia International Airport "Anna Pollatou"|Kefallinia Island|GR|Kefallinia
KLX|M|Kalamata Airport|Kalamata|GR|
KGS|L|Kos International Airport "Ippokratis"|Kos Island|GR|
AOK|M|Karpathos Airport|Karpathos Island|GR|
CFU|L|Corfu Ioannis Kapodistrias International Airport|Kerkyra (Corfu)|GR|Corfu
KVA|L|Kavala Alexander the Great International Airport|Kavala|GR|Megas Alexandros
KZI|M|Kozani National Airport Filippos|Kozani|GR|
JMK|M|Mykonos Island National Airport|Mykonos|GR|
MJT|M|Mytilene International Airport|Mytilene|GR|
PVK|M|Aktion National Airport|Preveza|GR|Preveza;Lefkada;Πρέβεζα;Λευκάδα
RHO|L|Rhodes International Airport "Diagoras"|Rhodes|GR|Diagoras International Airport
GPA|M|Patras Araxos Agamemnon Airport|Patras|GR|
CHQ|L|Chania International Airport|Souda|GR|
JSI|M|Skiathos Island National Airport|Skiathos|GR|Alexandros Papadiamantis Airport
SMI|M|Samos Airport|Samos Island|GR|
JTR|L|Santorini International Airport|Santorini Island|GR|
JSH|M|Sitia Airport|Crete Island|GR|
SKG|L|Thessaloniki Macedonia International Airport|Thessaloniki|GR|Makedonia. Macedonia. Salonica
ZTH|L|Zakynthos International Airport "Dionysios Solomos"|Zakynthos|GR|Zakinthos
BUD|L|Budapest Liszt Ferenc International Airport|Budapest|HU|Ferihegyi nemzetközi repülőtér;Budapest Liszt Ferenc international Airport
DEB|L|Debrecen International Airport|Debrecen|HU|Debreceni nemzetközi repülőtér
PEV|L|Pécs-Pogány International Airport|Pécs|HU|Pecs South Airport
SOB|M|Hévíz–Balaton Airport|Sármellék|HU|Sármellék International;FlyBatalon Airport;Batalon Airport;Sármellék Nemzetközi Repülőtér
CRV|M|Crotone Sant'Anna Pythagoras Airport|Isola di Capo Rizzuto (KR)|IT|Sant'Anna Airport
BRI|L|Bari Karol Wojtyła International Airport|Bari|IT|Bari "Karol Wojtyla" International Airport;Palese Macchie Airport;Palese Airport
FOG|M|Foggia Gino Lisa Airport|Foggia (FG)|IT|Foggia Airport
PSR|L|Abruzzo Airport|Pescara|IT|Pescara;Abruzzo Pasquale Liberi International
BDS|L|Brindisi Airport|Brindisi|IT|Brindisi Papola Casale Airport;Brindisi Salento Airport;Brindisi Casale Antonio Papolo Airport;Salento Airport
SUF|L|Lamezia Terme Sant'Eufemia International Airport|Lamezia Terme (CZ)|IT|
CIY|M|Comiso Airport|Comiso|IT|Vincenzo Magliocco Airport;Aeroporto di Comiso
CTA|L|Catania-Fontanarossa Airport|Catania|IT|Lanza Di Trabie;Catania-Fontanarossa Vincenzo Bellini
LMP|M|Lampedusa Airport|Lampedusa|IT|
PNL|M|Pantelleria Airport|Pantelleria (TP)|IT|I D'Amico
PMO|L|Falcone–Borsellino Airport|Palermo|IT|Palermo Airport;Punta Raisi Airport
REG|M|Reggio Calabria Airport|Reggio Calabria|IT|Tito Minniti
TPS|M|Vincenzo Florio Airport Trapani-Birgi|Trapani (TP)|IT|Vincenzo Florio Airport;Trapani Airport;Aeroporto Vincenzo Florio di Trapani-Birgi
AHO|M|Alghero-Fertilia Airport|Alghero|IT|Alghero Airport;Sardinia;Alghero - Riviera del Corallo Airport
CAG|L|Cagliari Elmas Airport|Cagliari|IT|Cagliari Airport;Elmas
OLB|L|Olbia Costa Smeralda Airport|Olbia (SS)|IT|
MXP|L|Milan Malpensa International Airport|Ferno (VA)|IT|Silvio Berlusconi
BGY|L|Il Caravaggio International Airport|Orio al Serio (BG)|IT|Orio al Serio International Airport;Il Caravaggio International Airport;Milan Bergamo Airport
TRN|L|Turin Airport|Caselle Torinese (TO)|IT|Torino-Caselle Airport;Sandro Pertini Airport;Turin-Caselle Airport
GOA|L|Genoa Cristoforo Colombo Airport|Genova (GE)|IT|Genova Sestri;Sestri Cristoforo Colombo Airport;Cristoforo Colombo Airport
LIN|L|Milano Linate Airport|Segrate (MI)|IT|E Forlanini
PMF|M|Parma Airport|Parma (PR)|IT|
CUF|M|Cuneo International Airport|Levaldigi (CN)|IT|Cuneo Levaldigi Airport;Turin Cuneo Airport
BZO|M|Bolzano Airport|Bolzano (BZ)|IT|G Sabelli;Dolomiti
BLQ|L|Bologna Guglielmo Marconi Airport|Bologna|IT|Guglielmo Marconi Airport;Borgo Panigale Airport
TSF|L|Treviso Airport|Treviso (TV)|IT|Venice-Treviso;Treviso-Sant'Angelo;Treviso Antonio Canova Airport
FRL|M|Forlì-Luigi Ridolfi International Airport|Forlì (FC)|IT|L Ridolfi;Ronco di Forlì
VBS|M|Brescia Gabriele d'Annunzio Airport|Montichiari (BS)|IT|Brescia-Montichiari
TRS|L|Trieste Airport|Ronchi dei Legionari/Trieste|IT|Ronchi Dei Legionari Airport;Trieste-Ronchi dei Legionari Airport
RMI|L|Federico Fellini International Airport|Rimini (RN)|IT|Rimini Miramare Airport;Rimini San Marino International Airport
VRN|L|Verona Villafranca Valerio Catullo Airport|Caselle (VR)|IT|Valerio Catullo;Villafranca International Airport;Valerio Catullo Airport;Villafranca Airport
AOI|M|Marche Airport|Falconara Marittima (AN)|IT|Ancona;Ancona Falconara Airport;Falconara;Raffaello Sanzio Airport
VCE|L|Venice Marco Polo Airport|Venezia (VE)|IT|Venezia-Tessera;Venice-Tessera
CIA|M|Ciampino–G. B. Pastine International Airport|Rome|IT|Giovan Battista Pastine Airport
FCO|L|Rome–Fiumicino Leonardo da Vinci International Airport|Rome|IT|Rome Fiumicino Airport;Fiumicino Airport
QSR|M|Salerno Costa d'Amalfi Airport|Salerno|IT|Mario Martucci Airport;Aeroporto di Salerno Costa d'Amalfi;Salerno-Pontecagnano Airport
EBA|M|Marina di Campo Airport|Campo nell'Elba (LI)|IT|Elba
NAP|L|Naples International Airport|Napoli|IT|Capodichino Airport;Aeroporto Internazionale di Napoli-Capodichino Ugo Niutta;Ariopuorto 'nternazziunale 'e Napule-Capod
PSA|L|Pisa International Airport|Pisa (PI)|IT|Galileo Galilei Airport;San Giusto Airport
FLR|L|Florence Airport, Peretola|Firenze (FI)|IT|Firenze;Amerigo Vespucci Airport;Aeroporto di Firenze-Peretola
PEG|L|Perugia San Francesco d'Assisi – Umbria International Airport|Perugia (PG)|IT|Perugia San Francesco d'Assisi;Perugia Sant'Egidio Airport;Umbria International Airport
LJU|L|Ljubljana Jože Pučnik Airport|Zgornji Brnik|SI|Ljubljana;Kranj
MBX|M|Maribor Edvard Rusjan Airport|Maribor|SI|
JCL|L|České Budějovice South Bohemian Airport|České Budějovice|CZ|Jihočeské letiště České Budějovice
KLV|M|Karlovy Vary Airport|Karlovy Vary|CZ|Karlovy Vary International
OSR|L|Leoš Janáček Airport Ostrava|Mošnov|CZ|Ostrava-Mošnov International Airport
PED|L|Pardubice Airport|Pardubice|CZ|Letiště Pardubice
PRG|L|Václav Havel Airport Prague|Prague|CZ|Letiště Praha-Ruzyně;Ruzyně International Airport;Letiště Václava Havla Praha
BRQ|M|Brno-Tuřany Airport|Brno|CZ|
TLV|L|Ben Gurion International Airport|Tel Aviv|IL|
ETM|L|Ramon International Airport|Eilat|IL|
HFA|M|Uri Michaeli Haifa International Airport|Haifa|IL|RAF Haifa
MLA|L|Malta International Airport|Valletta|MT|Luqa Airport;Valletta;Gudja;RAF Luqa
GRZ|L|Graz Airport|Feldkirchen bei Graz|AT|Thalerhof Airport;Fliegerhorst Nittner;Nittner Air Base;Christophorus 12
INN|L|Innsbruck Airport|Innsbruck|AT|Kranebitten Airport
KLU|L|Klagenfurt Airport|Klagenfurt am Wörthersee|AT|Kärnten Airport;Christophorus 11
LNZ|L|Linz-Hörsching Airport|Linz|AT|Blue Danube Airport;Vogler Air Base;Fliegerhorst Vogler;Christophorus 10
SZG|L|Salzburg Airport|Salzburg|AT|Christophorus 6
VIE|L|Vienna International Airport|Vienna|AT|
SMA|M|Santa Maria Airport|Vila do Porto|PT|
BGC|M|Bragança Airport|Bragança|PT|
CAT|M|Cascais Airport|Cascais|PT|Tires
FLW|M|Flores Airport|Santa Cruz das Flores|PT|
FAO|L|Faro - Gago Coutinho International Airport|Faro|PT|
GRW|M|Graciosa Airport|Santa Cruz da Graciosa|PT|
HOR|M|Horta Airport|Horta|PT|
TER|M|Lajes Airport|Praia da Vitória|PT|Terceira Island
FNC|L|Cristiano Ronaldo International Airport|Funchal|PT|Madeira;Funchal
PDL|L|João Paulo II Airport|Ponta Delgada|PT|
PIX|M|Pico Airport|Pico Island|PT|
PRM|M|Portimão Airport|Portimão|PT|
OPO|L|Francisco de Sá Carneiro Airport|Porto|PT|
PXO|M|Porto Santo Airport|Vila Baleira|PT|
LIS|L|Lisbon Humberto Delgado Airport|Lisbon|PT|Lisboa;Portela
SJZ|M|São Jorge Airport|Velas|PT|
VRL|M|Vila Real Airport|Vila Real|PT|
VSE|M|Aerodromo Goncalves Lobato (Viseu Airport)|Viseu|PT|
BNX|L|Banja Luka International Airport|Mahovljani|BA|Mahovljani Airport
OMO|L|Mostar International Airport|Mostar|BA|
SJJ|L|Sarajevo International Airport|Sarajevo|BA|
TZL|L|Tuzla International Airport|Dubrave Gornje|BA|
ARW|M|Arad International Airport|Arad|RO|
BCM|L|Bacău George Enescu International  Airport|Bacău|RO|Bacau;RoAF 95th Air Base
BAY|M|Maramureș International Airport|Tăuții-Măgherăuș|RO|Baia Mare
BBU|L|Bucharest Băneasa Aurel Vlaicu International Airport|Bucharest|RO|Băneasa;Aurel Vlaicu International;Bucharest City
GHV|L|Brașov-Ghimbav International Airport|Brașov (Ghimbav)|RO|Aeroportul Internațional Brașov-Ghimbav
CND|L|Mihail Kogălniceanu International Airport|Constanța|RO|Constanța;Mihail Kogalniceanu;RoAF 57th Air Base
CLJ|L|Avram Iancu Cluj International Airport|Cluj-Napoca|RO|Someşeni Airport
CRA|L|Craiova International Airport|Craiova|RO|
IAS|L|Iaşi International Airport|Iaşi|RO|Iasi;Jassy
OMR|L|Oradea International Airport|Oradea|RO|
OTP|L|Bucharest Henri Coandă International Airport|Otopeni|RO|Otopeni Airport;RoAF 90th Airlift Base
SBZ|L|Sibiu International Airport|Sibiu|RO|
SUJ|M|Satu Mare International Airport|Satu Mare|RO|
SCV|L|Suceava Ștefan cel Mare International Airport|Suceava|RO|
TGM|M|Târgu Mureş Transilvania International Airport|Recea|RO|Vidrasau;Vidrasău
TSR|L|Timișoara Traian Vuia International Airport|Timişoara|RO|RoAF 93rd Air Base;Giarmata Airport;Temesvár;Temeschburg;Temeswar;Temeschwar;Тимишоара;Темишвар;Temišvar;Banat
GVA|L|Geneva International Airport|Geneva|CH|Cointrin Airport
LUG|M|Lugano Airport|Agno|CH|
BRN|M|Bern Airport|Bern|CH|Belp;Bern-Belp;Bern-Belp Regional Airfield;Regionalflugplatz Bern-Belp
ZRH|L|Zürich Airport|Zurich|CH|
ACH|M|Sankt Gallen Altenrhein Airport|St. Gallen|CH|
ESB|L|Esenboğa International Airport|Ankara|TR|
AYT|L|Antalya International Airport|Antalya|TR|
GZT|L|Gaziantep Oğuzeli International Airport|Gaziantep|TR|
KFS|M|Kastamonu Airport|Kastamonu|TR|
KYA|L|Konya Airport|Konya|TR|
MZH|M|Amasya Merzifon Airport|Amasya|TR|
VAS|M|Sivas Nuri Demirağ Airport|Sivas|TR|
ONQ|M|Zonguldak Çaycuma Airport|Zonguldak|TR|
MLX|M|Malatya Erhaç Airport|Malatya|TR|
ASR|L|Kayseri Erkilet International Airport|Kayseri|TR|Erkilet
TJK|M|Tokat Airport|Tokat|TR|
DNZ|M|Çardak Airport|Denizli|TR|
NAV|L|Nevşehir Kapadokya Airport|Nevşehir|TR|
BZI|M|Balıkesir Airport|Balıkesir|TR|Balıkesir Air Base;Balıkesir Central;Balıkesir Merkez
CKZ|M|Çanakkale Airport|Çanakkale|TR|
ADB|L|Adnan Menderes International Airport|Gaziemir|TR|İzmir
YEI|M|Bursa Yenişehir Airport|Yenişehir|TR|
DLM|L|Dalaman International Airport|Dalaman|TR|
TEQ|M|Tekirdağ Çorlu Airport|Çorlu|TR|
AOE|L|Hasan Polatkan Airport|Eskişehir|TR|Anadolu Airport
KZR|M|Zafer Airport|Altıntaş|TR|
EZS|M|Elazığ Airport|Elazığ|TR|
OGU|M|Ordu–Giresun Airport|Ordu|TR|
DIY|M|Diyarbakır Airport|Diyarbakır|TR|
ERC|M|Erzincan Airport|Erzincan|TR|
ERZ|M|Erzurum International Airport|Erzurum|TR|
KSY|M|Kars Airport|Kars|TR|
TZX|M|Trabzon International Airport|Trabzon|TR|
VAN|M|Van Ferit Melen Airport|Van|TR|
BAL|M|Batman Airport|Batman|TR|
MSR|M|Muş Airport|Muş|TR|
NOP|M|Sinop Airport|Sinop|TR|
KCM|M|Kahramanmaraş Airport|Kahramanmaraş|TR|
AJI|M|Ağrı Airport|Ağrı|TR|
ADF|M|Adıyaman Airport|Adıyaman|TR|
MQM|M|Mardin Airport|Mardin|TR|
GNY|L|Şanlıurfa GAP Airport|Şanlıurfa|TR|
IGD|M|Iğdır Airport|Iğdır|TR|
BGG|M|Bingöl Airport|Bingöl|TR|Çeltiksuyu
NKT|M|Şırnak Şerafettin Elçi Airport|Şırnak|TR|
YKO|M|Hakkari Yüksekova Airport|Hakkari|TR|
HTY|M|Hatay Airport|Antakya|TR|hatay;antakya;samandag
COV|L|Çukurova International Airport|Tarsus|TR|Çukurova International Airport
ISE|M|Süleyman Demirel International Airport|Isparta|TR|
EDO|L|Balıkesir Koca Seyit Airport|Edremit|TR|
BJV|L|Milas Bodrum International Airport|Bodrum|TR|
GZP|M|Gazipaşa-Alanya Airport|Gazipaşa|TR|
SZF|M|Samsun-Çarşamba Airport|Samsun|TR|
SAW|L|Istanbul Sabiha Gökçen International Airport|Pendik, Istanbul|TR|Sabiha Gökçen Havalimanı
IST|L|İstanbul Airport|Istanbul|TR|Arnavutköy;イスタンブール空港
RZV|M|Rize–Artvin Airport|Rize|TR|
RMO|L|Chişinău International Airport|Chişinău|MD|
OHD|L|Ohrid St. Paul the Apostle Airport|Ohrid|MK|
SKP|L|Skopje International Airport|Ilinden|MK|Petrovec
GIB|L|Gibraltar Airport|Gibraltar|GI|
BEG|L|Belgrade Nikola Tesla Airport|Belgrade|RS|Beograd;Surčin Airport
KVO|M|Morava Airport|Kraljevo|RS|Lađevci Airport
INI|L|Niš Constantine the Great Airport|Niš|RS|Aerodrom Konstantin Veliki Niš
TGD|L|Podgorica Airport / Podgorica Golubovci Airbase|Podgorica|ME|Podgorica Airbase;Golubovci Airbase;Аеродром Подгорица;Aerodrom Podgorica
TIV|M|Tivat Airport|Tivat|ME|Аеродром Тиват;Aerodrom Tivat;Zračna luka Tivat
LZG|M|Langzhong Gucheng Airport|Nanchong (Langzhong)|CN|
BTS|L|M. R. Štefánik Airport|Bratislava|SK|
KSC|M|Košice International Airport|Košice|SK|
SLD|M|Sliač Airport|Sliač|SK|
TAT|M|Poprad-Tatry Airport|Poprad|SK|
GDT|M|JAGS McCartney International Airport|Cockburn Town|TC|
NCA|M|North Caicos Airport|North Caicos|TC|
PLS|L|Providenciales International Airport|Providenciales|TC|
XSC|M|South Caicos Airport|South Caicos|TC|
BRX|M|Maria Montez International Airport|Barahona|DO|
AZS|M|Samaná El Catey International Airport|Samana|DO|
JBQ|M|La Isabela International Airport|La Isabela|DO|Dr Joaquin Balaguer International Airport
LRM|L|Casa De Campo International Airport|La Romana|DO|
PUJ|L|Punta Cana International Airport|Punta Cana|DO|
POP|M|Gregorio Luperon International Airport|Puerto Plata|DO|La Union
SDQ|L|Las Américas International Airport|Santo Domingo|DO|Aeropuerto Internacional de Las Américas;José Francisco Peña Gómez Intl
STI|L|Cibao International Airport|Santiago|DO|
GUA|L|La Aurora International Airport|Guatemala City|GT|
PBR|M|Puerto Barrios Airport|Puerto Barrios|GT|
RER|M|Retalhuleu Airport|Retalhuleu|GT|
FRS|M|Mundo Maya International Airport|San Benito|GT|Flores International Airport
LCE|M|Golosón International Airport|La Ceiba|HN|Hector C. Moncada Air Base;Guillermo Anderson International Airport
SAP|L|Ramón Villeda Morales International Airport|San Pedro Sula|HN|
GJA|M|La Laguna Airport|Guanaja|HN|
RTB|L|Juan Manuel Gálvez International Airport|Coxen Hole|HN|Roatán;Roatan International
XPL|L|Palmerola International Airport|Palmerola|HN|Comayagua International;Soto Cano;Palmerola Air Base;José Enrique Soto Cano Air Base;Tegucigalpa
TGU|M|Toncontín Airport|Tegucigalpa|HN|Teniente Coronel Hernán Acosta Mejía Airport
OCJ|M|Ian Fleming International Airport|Boscobel|JM|Boscobel Aerodrome
KIN|L|Norman Manley International Airport|Kingston|JM|
MBJ|L|Sangster International Airport|Montego Bay|JM|Montego Bay
KTP|M|Tinson Pen Airport|Tinson Pen|JM|
ACA|L|General Juan N. Álvarez International Airport|Acapulco|MX|Acapulco International Airport
AGU|L|Aguascalientes International Airport|Aguascalientes|MX|Jesús Terán Peredo International Airport;Licenciado Jesús Terán Peredo;Aeropuerto Internacional Jesús Terán Peredo
HUX|L|Bahías de Huatulco International Airport|Huatulco|MX|
CME|M|Ciudad del Carmen International Airport|Ciudad del Carmen|MX|
CUL|L|Bachigualato Federal International Airport|Culiacán|MX|Federal de Bachigualato International Airport;Culiacán International Airport
CTM|M|Chetumal International Airport|Chetumal|MX|Aeropuerto Internacional de Chetumal
CEN|M|Ciudad Obregón International Airport|Ciudad Obregón|MX|
CPE|M|Ingeniero Alberto Acuña Ongay International Airport|Campeche|MX|
CJS|L|Abraham González International Airport|Ciudad Juárez|MX|
CUU|L|General Roberto Fierro Villalobos International Airport|Chihuahua|MX|
CVM|M|General Pedro Jose Mendez International Airport|Ciudad Victoria|MX|
CZM|L|Cozumel International Airport|Cozumel|MX|
DGO|M|General Guadalupe Victoria International Airport|Durango|MX|Aeropuerto Internacional General Guadalupe Victoria
TPQ|M|Amado Nervo National Airport|Tepic|MX|Tepic Airport
GDL|L|Guadalajara International Airport|Guadalajara|MX|Miguel Hidalgo y Costilla Guadalajara
GYM|M|General José María Yáñez International Airport|Guaymas|MX|
HMO|L|General Ignacio L. Pesqueira International Airport|Hermosillo|MX|
CLQ|M|Licenciado Miguel de la Madrid International Airport|Colima|MX|Aeropuerto Internacional Licenciado Miguel de la Madrid;Colima Airport
SLW|M|Plan de Guadalupe International Airport|Saltillo|MX|Saltillo International Airport
IZT|M|General Antonio Cárdenas Rodríguez National Airport / Ixtepec Air Base|Ixtepec|MX|Aeropuerto Nacional General Antonio Cárdenas Rodríguez
LMM|M|Valle del Fuerte International Airport|Los Mochis|MX|
BJX|L|Guanajuato International Airport|Silao|MX|Del Bajío International Airport;León/Bajío International Airport
LAP|M|Manuel Márquez de León International Airport|La Paz|MX|
LTO|L|Loreto International Airport|Loreto|MX|
MAM|M|General Servando Canales International Airport|Matamoros|MX|
MID|L|Manuel Crescencio Rejón International Airport|Mérida|MX|
MXL|M|General Rodolfo Sánchez Taboada International Airport|Mexicali|MX|Mexicali Airport;Aeropuerto Internacional Gral. Rodolfo Sánchez Taboada
MLM|L|General Francisco J. Mujica International Airport|Morelia|MX|
MTT|M|Minatitlán/Coatzacoalcos International Airport|Cosoleacaque|MX|
MEX|L|Mexico City Benito Juárez International Airport|Mexico City|MX|Ciudad de México
MTY|L|Monterrey International Airport|Monterrey|MX|General Mariano Escobedo;Apodaca
MZT|L|General Rafael Buelna International Airport|Mazatlàn|MX|
NLD|M|Quetzalcóatl International Airport|Nuevo Laredo|MX|
OAX|L|Xoxocotlán International Airport|Oaxaca|MX|Aeropuerto Internacional Xoxocotlán;Oaxaca International Airport
PAZ|M|El Tajín National Airport|Poza Rica|MX|
PBC|L|Hermanos Serdán International Airport|Puebla|MX|Aeropuerto Internacional Hermanos Serdán;Puebla International Airport
PDS|M|Piedras Negras International Airport|Piedras Negras|MX|
UPN|M|Uruapan - Licenciado y General Ignacio Lopez Rayon International Airport|Uruapan|MX|
PVR|L|Puerto Vallarta International Airport|Puerto Vallarta|MX|Licenciado Gustavo Díaz Ordaz
PXM|M|Puerto Escondido International Airport|Puerto Escondido|MX|Aeropuerto Internacional de Puerto Escondido
QRO|L|Querétaro Intercontinental Airport|Querétaro|MX|
REX|M|General Lucio Blanco International Airport|Reynosa|MX|
SJD|L|Los Cabos International Airport|San José del Cabo|MX|
CSW|M|Cabo San Lucas International Airport|Cabo San Lucas|MX|
NLU|L|Felipe Ángeles International Airport|Mexico City|MX|Santa Lucia AFB;Mexico City Santa Lucía Airport;Zumpango;Aeropuerto Internacional General Felipe Ángeles
SLP|M|Ponciano Arriaga International Airport|San Luis Potosí|MX|Estafeta
TRC|M|Francisco Sarabia Tinoco International Airport|Torreón|MX|
TGZ|M|Angel Albino Corzo International Airport|Tuxtla Gutiérrez|MX|Tuxtla Gutiérrez International Airport
TIJ|L|General Abelardo L. Rodriguez International Airport|Tijuana|MX|
TQO|L|Felipe Carrillo Puerto International Airport Tulum|Tulum|MX|
TAM|M|General Francisco Javier Mina International Airport|Ciudad Madero|MX|Tampico
TLC|L|Adolfo López Mateos International Airport|Toluca|MX|Aeropuerto Internacional Adolfo López Mateos
TAP|M|Tapachula International Airport|Tapachula|MX|Aeropuerto Internacional de Tapachula
CUN|L|Cancún International Airport|Cancún|MX|
VSA|L|Carlos Rovirosa Pérez International Airport|Villahermosa|MX|Villahermosa International Airport
VER|L|General Heriberto Jara International Airport|Veracruz|MX|
ZCL|M|General Leobardo C. Ruiz International Airport|Zacatecas|MX|Zacatecas International Airport;Aeropuerto Internacional General Leobardo C. Ruiz
ZIH|L|Ixtapa-Zihuatanejo International Airport|Ixtapa|MX|Aeropuerto Internacional de Zihuatanejo
ZLO|M|Playa de Oro International Airport|Manzanillo|MX|Manzanillo Costalegre;Aeropuerto Internacional Playa de Oro
BEF|M|Bluefields Airport|Bluefields|NI|
MGA|L|Augusto C. Sandino (Managua) International Airport|Managua|NI|
PUZ|M|Puerto Cabezas Airport|Puerto Cabezas|NI|
BOC|M|Bocas del Toro "Isla Colón" International Airport|Isla Colón|PA|Jose Ezequiel Hall
CTD|M|Alonso Valderrama Airport|Chitré|PA|
CHX|M|Changuinola Captain Manuel Niño International Airport|Changuinola|PA|
DAV|M|Enrique Malek International Airport|David|PA|
ONX|M|Enrique Adolfo Jimenez Airport|Colón|PA|
BLB|M|Panamá Pacífico International Airport|Panamá City|PA|Howard Air Force Base;Panama Pacifico
PAC|M|Marcos A. Gelabert International Airport|Albrook|PA|Balboa. Albrook AFS. MPLB
PTY|L|Tocumen International Airport|Tocumen|PA|La Joya No 1
FON|M|La Fortuna Arenal Airport|La Fortuna|CR|El Tanque Airport
GLF|M|Golfito Airport|Golfito|CR|
LIR|L|Daniel Oduber Quirós International Airport|Liberia|CR|Guanacaste;Liberia International
LIO|M|Limón International Airport|Limón|CR|
NOB|M|Nosara Airport|Nicoya|CR|
SJO|L|Juan Santamaría International Airport|San José (Alajuela)|CR|
PJM|M|Puerto Jimenez Airport|Puerto Jimenez|CR|Corcovado National Park
SYQ|M|Tobías Bolaños International Airport|San Jose|CR|Aeropuerto Internacional Tobías Bolaños Palma
XQP|M|Quepos Managua Airport|Quepos|CR|
SAL|L|El Salvador International Airport Saint Óscar Arnulfo Romero y Galdámez|San Salvador (San Luis Talpa)|SV|Monseñor Óscar Arnulfo Romero International Airport;Comalapa International Airport
ILS|M|Ilopango International Airport|San Salvador|SV|
CYA|M|Antoine-Simon International Airport|Les Cayes|HT|
CAP|L|Cap Haitien International Airport|Cap Haitien|HT|
JEE|M|Jérémie Airport|Carrefour Sanon|HT|
PAP|L|Toussaint Louverture International Airport|Port-au-Prince|HT|
BCA|M|Gustavo Rizo Airport|Baracoa|CU|
BYM|M|Carlos Manuel de Cespedes Airport|Bayamo|CU|
CCC|M|Jardines Del Rey Airport|Cayo Coco|CU|Cayo Coco
CFG|M|Jaime Gonzalez Airport|Cienfuegos|CU|Las Villas Airport
CYO|M|Vilo Acuña International Airport|Cayo Largo del Sur|CU|
CMW|L|Ignacio Agramonte International Airport|Camaguey|CU|
SCU|L|Antonio Maceo International Airport|Santiago|CU|
HAV|L|José Martí International Airport|Havana|CU|Habana
HOG|L|Frank Pais International Airport|Holguin|CU|
MZO|M|Sierra Maestra International Airport|Manzanillo|CU|
GER|M|Rafael Cabrera Airport|Nueva Gerona|CU|
SNU|L|Abel Santamaria International Airport|Santa Clara|CU|
TND|M|Alberto Delgado Airport|Trinidad|CU|
VRA|L|Juan Gualberto Gomez International Airport|Matanzas|CU|Varadero
VTU|M|Hermanos Ameijeiras Airport|Las Tunas|CU|
CYB|M|Charles Kirkconnell International Airport|West End|KY|
GCM|L|Owen Roberts International Airport|George Town|KY|Grand Cayman;George Town
ASD|M|Andros Town Airport|Andros Town|BS|
TZN|M|Congo Town Airport|Andros|BS|Congotown Airport;South Andros Airport
MHH|M|Leonard M. Thompson International Airport|Marsh Harbour|BS|Marsh Harbour International Airport
SAQ|M|San Andros Airport|Andros Island|BS|
AXP|M|Spring Point Airport|Spring Point|BS|
TCB|M|Treasure Cay Airport|Treasure Cay|BS|
CCZ|M|Chub Cay Airport|Chub Cay|BS|
BIM|M|South Bimini Airport|South Bimini|BS|
ATC|M|Arthur's Town Airport|Arthur's Town|BS|
TBI|M|New Bight Airport|Cat Island|BS|
CRI|M|Colonel Hill Airport|Colonel Hill|BS|Crooked Island Airport
GGT|M|Exuma International Airport|Moss Town|BS|
ELH|M|North Eleuthera Airport|North Eleuthera|BS|
GHB|M|Governor's Harbour Airport|Governor's Harbour|BS|
RSD|M|Rock Sound International Airport|Rock Sound|BS|
FPO|L|Grand Bahama International Airport|Freeport|BS|
IGA|M|Inagua Airport|Matthew Town|BS|Inagua International
LGI|M|Deadman's Cay Airport|Deadman's Cay|BS|
SML|M|Stella Maris Airport|Stella Maris|BS|
MYG|M|Mayaguana Airport|Abraham Bay Settlement|BS|
NAS|L|Lynden Pindling International Airport|Nassau|BS|Windsor Field;Nassau International Airport
ZSA|L|San Salvador International Airport|San Salvador|BS|Cockburn Town Airport
BZE|L|Philip S. W. Goldson International Airport|Belize City|BZ|Belize International;Ladyville
PLJ|M|Placencia Airport|Placencia|BZ|
RAR|L|Rarotonga International Airport|Avarua|CK|
NAN|L|Nadi International Airport|Nadi|FJ|
SUV|L|Nausori International Airport|Nausori|FJ|
LBS|M|Labasa Airport|Labasa|FJ|
TBU|L|Fua'amotu International Airport|Nuku'alofa|TO|
HPA|M|Lifuka Island Airport|Lifuka|TO|Salote Pilolevu Airport;Haapai
VAV|L|Vava'u International Airport|Vava'u Island|TO|Vavau;Lupepau'u
PHG|M|Port Harcourt City Airport / Port Harcourt Air Force Base|Port Harcourt|NG|Port Harcourt NAF Base
FUN|M|Funafuti International Airport|Funafuti|TV|
TRW|L|Bonriki International Airport|South Tarawa|KI|Bonriki;Mullinix;Tarawa
IUE|M|Niue International Airport|Alofi|NU|Hanan International Airport
NLH|M|Ninglang Luguhu Airport|Ninglang|CN|
WLS|L|Hihifo Airport|Wallis Island|WF|
PHH|L|Pokhara International Airport|Pokhara|NP|
APW|L|Faleolo International Airport|Apia|WS|
PPG|L|Pago Pago International Airport|Pago Pago|AS|
PPT|L|Fa'a'ā International Airport|Papeete|PF|
RUR|M|Rurutu Airport||PF|
TUB|M|Tubuai Airport||PF|
AAA|M|Anaa Airport|Anaa|PF|
FGU|M|Fangatau Airport|Fangatau|PF|
TIH|M|Tikehau Airport|Tuherahera|PF|Palliser Islands
FAV|M|Fakarava Airport||PF|
XMH|M|Manihi Airport||PF|
GMR|M|Totegegie Airport||PF|
KKR|M|Kaukura Airport|Raitahiti|PF|
MKP|M|Makemo Airport|Makemo|PF|
TKP|M|Takapoto Airport||PF|
AXR|M|Arutua Airport||PF|
MVT|M|Mataiva Airport||PF|
AHE|M|Ahe Airport|Ahe Atoll|PF|Tenukupara
TKX|M|Takaroa Airport||PF|
NHV|M|Nuku Hiva Airport|Nuku Hiva|PF|
AUQ|M|Hiva Oa-Atuona Airport|Hiva Oa Island|PF|
BOB|M|Bora Bora Airport|Motu Mute|PF|
RGI|M|Rangiroa Airport||PF|
HUH|M|Huahine-Fare Airport|Fare|PF|
MOZ|M|Moorea Temae Airport|Moorea-Maiao|PF|Temae Airport;Moorea Temae Airport
HOI|M|Hao Airport|Otepa|PF|
MAU|M|Maupiti Airport||PF|
RFP|M|Raiatea Airport|Uturoa|PF|
SON|M|Santo Pekoa International Airport|Luganville|VU|
VLI|L|Bauerfield International Airport|Port Vila|VU|Efate Field;Vila Field;McDonald Field;Bauer Field
TAH|M|Whitegrass Airport|Tanna Island|VU|
TGJ|M|Tiga Airport|Tiga|NC|
KNQ|M|Koné Airport|Koné|NC|
ILP|M|Île des Pins Airport|Île des Pins|NC|
LIF|M|Lifou Airport|Lifou|NC|
GEA|M|Nouméa Magenta Airport|Nouméa|NC|l'Aéroport de Nouméa Magenta
MEE|M|Maré Airport|Maré|NC|
TOU|M|Touho Airport|Touho|NC|
UVE|M|Ouvéa Airport|Ouvéa|NC|
NOU|L|La Tontouta International Airport|Nouméa (La Tontouta)|NC|Aéroport de Nouméa - La Tontouta
AKL|L|Auckland International Airport|Auckland|NZ|
TUO|M|Taupo Airport|Taupo|NZ|
CHC|L|Christchurch International Airport|Christchurch|NZ|
CHT|M|Inia William Tuuta Memorial Airport|Te One|NZ|Karewa
DUD|M|Dunedin International Airport|Dunedin|NZ|Momona Airport
GIS|M|Gisborne Airport|Gisborne|NZ|
HKK|M|Hokitika Airfield||NZ|
HLZ|M|Hamilton International Airport|Hamilton|NZ|
KKE|M|Kerikeri Airport|Kerikeri|NZ|Bay of Islands Airport
KAT|M|Kaitaia Airport|Awanui|NZ|
NPL|M|New Plymouth Airport|New Plymouth|NZ|
NPE|M|Hawke's Bay Airport|Napier|NZ|
NSN|M|Nelson Airport|Nelson|NZ|
IVC|M|Invercargill Airport|Invercargill|NZ|
PMR|M|Palmerston North Airport|Palmerston North|NZ|
ZQN|L|Queenstown Airport|Queenstown|NZ|
ROT|M|Rotorua Regional Airport|Rotorua|NZ|
TRG|M|Tauranga Airport|Tauranga|NZ|
TIU|M|Timaru Airport||NZ|
BHE|M|Woodbourne Airport|Blenheim|NZ|
WKA|M|Wanaka Airport|Wanaka|NZ|Luggate Airport
WHK|M|Whakatāne Airport|Whakatāne|NZ|Whakatane
WLG|L|Wellington International Airport|Wellington|NZ|
WRE|M|Whangarei Airport|Whangarei|NZ|
WSZ|M|Westport Airport|Westport|NZ|
WAG|M|Wanganui Airport|Wanganui|NZ|
HEA|L|Herat - Khwaja Abdullah Ansari International Airport|Guzara|AF|
KBL|L|Kabul International Airport|Kabul|AF|Hamid Karzai International Airport;Khwaja Rawash Airport
KDH|L|Ahmad Shah Baba International Airport|Kandahar|AF|Kandahar International Airport;Kandahar Airfield
KHT|M|Khost International Airport|Khost|AF|FOB Chapman
MZR|L|Mazar-i-Sharif International Airport|Mazar-i-Sharif|AF|Mazari Sharif
BAH|L|Bahrain International Airport|Manama|BH|مطار البحرين الدولي;RAF Bahrain;RAF Muharraq
OCS|L|Corisco International Airport|Corisco Island|GQ|
AHB|L|Abha International Airport|Abha|SA|Abha International Airport
HOF|L|Al-Ahsa International Airport|Hofuf|SA|
ULH|L|Al-Ula International Airport|Al-Ula|SA|Prince Abdul majeed bin Abdulaziz Domestic Airport
ABT|M|King Saud Bin Abdulaziz (Al Baha) Airport|Al-Baha|SA|Al-Aqiq
BHH|M|Bisha Airport|Bisha|SA|
DMM|L|King Fahd International Airport|Ad Dammam|SA|
DWD|M|Dawadmi Domestic Airport|Dawadmi|SA|Al Dawadmi Airport
GIZ|M|Jizan Regional Airport / King Abdullah bin Abdulaziz Airport|Jizan|SA|Gizan
ELQ|L|Prince Naif bin Abdulaziz International Airport|Qassim|SA|Gassim
URY|M|Gurayat Domestic Airport|Gurayat|SA|Guriat Airport
HAS|L|Hail International Airport|Hail|SA|Hail Airport
JED|L|King Abdulaziz International Airport|Jeddah|SA|Mecca;Hajj
KMC|M|King Khaled Military City Airport|King Khaled Military City|SA|
MED|L|Prince Mohammad Bin Abdulaziz Airport|Medina|SA|Medinah
EAM|M|Najran Domestic Airport|Najran|SA|
NUM|L|Neom Bay Airport|Sharma|SA|Neom Bay;Sharma
AQI|L|Qaisumah–Hafar Al-Batin International Airport|Qaisumah|SA|Qaisumah Domestic Airport
RAH|M|Rafha Domestic Airport|Rafha|SA|
RUH|L|King Khalid International Airport|Riyadh|SA|Riyad
RAE|M|Arar Domestic Airport|Arar|SA|
SHW|M|Sharurah Domestic Airport|Sharurah|SA|
AJF|L|Al-Jawf International Airport|Al-Jawf|SA|Al Jouf Airport;Al Jawf;Al Jawf Airport;Al Jouf Regional Airport;Al Jawf Regional Airport
TUU|L|Prince Sultan bin Abdulaziz International Airport|Tabuk|SA|Tabuk Airport;Tabuk Regional Airport
TIF|L|Taif International Airport|Taif|SA|Taif Airport;Ta'if Airport;Taif Regional Airport
TUI|M|Turaif Domestic Airport|Turaif|SA|
WAE|M|Wadi Al Dawasir Domestic Airport|Wadi Al Dawasir|SA|
EJH|M|Al Wajh Domestic Airport|Al Wajh|SA|Wedjh;Wejh
YNB|L|Prince Abdulmohsen Bin Abdulaziz International Airport|Yanbu|SA|Yenbo;Yanbu Airport;Prince Abdul Mohsin bin Abdulaziz International Airport;Prince Abdulmohsin bin Abdulaziz Internation
ABD|L|Abadan Ayatollah Jami International Airport|Abadan|IR|Abadan Airport;فرودگاه بین‌المللی آبادان
DEF|M|Dezful Airport|Dezful|IR|Vahdati Air Base
GCH|M|Gachsaran Airport|Gachsaran|IR|
MRX|M|Mahshahr Airport|Mahshahr|IR|
AWZ|L|Qasem Soleimani International Airport|Ahvaz|IR|Ahvaz;Ahvaz International Airport;Ahwaz
AEU|M|Abu Musa Island Airport|Abu Musa|IR|
BUZ|M|Bushehr Airport|Bushehr|IR|
KIH|L|Kish International Airport|Kish Island|IR|
BDH|M|Bandar Lengeh International Airport|Bandar Lengeh|IR|Lengeh
PGU|M|Persian Gulf International Airport|Khiyaroo|IR|Asalouyeh;Khalije Fars;PSEEZ;Bandar Asalouyeh;Pars-Special-Zone;عسلویه
KHK|M|Khark Airport|Khark|IR|
KSH|M|Shahid Ashrafi Esfahani Airport|Kermanshah|IR|
KHD|M|Khoram Abad Airport||IR|
SDG|M|Sanandaj Airport||IR|
KKS|M|Kashan Airport|Kashan|IR|
IFN|L|Isfahan Shahid Beheshti International Airport|Isfahan|IR|Esfahan
RAS|M|Sardar-e-Jangal Airport|Rasht|IR|
HDM|M|Hamadan Airport|Hamadan|IR|
IKA|L|Imam Khomeini International Airport|Tehran|IR|Ahmadabad
THR|L|Mehrabad International Airport|Tehran|IR|
PYK|L|Payam International Airport|Karaj|IR|
BND|L|Bandar Abbas International Airport|Bandar Abbas|IR|
KER|L|Ayatollah Hashemi Rafsanjani International Airport|Kerman|IR|
BXR|M|Bam Airport|Bam|IR|
GSM|L|Qeshm International Airport|Qeshm(Dayrestan)|IR|Qeshm Island
RJN|M|Rafsanjan Airport|Rafsanjan|IR|
XBJ|L|Birjand International Airport|Birjand|IR|
MHD|L|Mashhad International Airport|Mashhad|IR|Shahid Hashemi Nejad Airport;Mashhad Shahid Hasheminejad International Airport
BJB|M|Bojnord Airport|Bojnord|IR|Bojnourd
AFZ|M|Sabzevar National Airport|Sabzevar|IR|
NSH|M|Nowshahr Airport|Nowshahr|IR|Noshahr
RZR|M|Ramsar Airport|Ramsar|IR|
SRY|M|Sari Dasht-e Naz International Airport|Sari|IR|
LRR|M|Lar Airport|Lar|IR|
LFM|M|Lamerd Airport|Lamerd|IR|
SYZ|L|Shiraz Shahid Dastghaib International Airport|Shiraz|IR|
ADU|M|Ardabil Airport|Ardabil|IR|
OMH|M|Urmia Airport|Urmia|IR|
TBZ|L|Tabriz International Airport|Tabriz|IR|IRIAF
AZD|M|Shahid Sadooghi Airport|Yazd|IR|
ZBR|M|Chabahar Konarak International Airport|Konarak|IR|
ZAH|L|Zahedan International Airport|Zahedan|IR|
AMM|L|Queen Alia International Airport|Amman|JO|
ADJ|L|Marka International (Amman Civil) Airport|Amman|JO|King Abdullah Air Base;Amman Civil Airport;Amman City Airport;Marka International Airport
AQJ|L|King Hussein International Airport|Aqaba|JO|
KWI|L|Kuwait International Airport|Kuwait City|KW|Al Mubarak Air Base;مطار الكويت الدولي
BEY|L|Beirut Rafic Hariri International Airport|Beirut|LB|Chaldea;Beirut Air Base;مطار بيروت رفيق الحريري الدولي
DQM|L|Duqm International Airport|Duqm|OM|
AUH|L|Zayed International Airport|Abu Dhabi|AE|Abu Dhabi International Airport
AAN|L|Al Ain International Airport|Al Ain|AE|
DXB|L|Dubai International Airport|Dubai|AE|مطار دبي الدولي‎;ドバイ国際空港
DWC|L|Al Maktoum International Airport|Dubai(Jebel Ali)|AE|Dubai World Central
FJR|L|Fujairah International Airport|Fujairah|AE|
RKT|L|Ras Al Khaimah International Airport|Ras Al Khaimah|AE|
SHJ|L|Sharjah International Airport|Sharjah|AE|
KHS|M|Khasab Airport|Khasab|OM|
MCT|L|Muscat International Airport|Muscat/Seeb|OM|Seeb International Airport;Masqat;Seeb
SLL|L|Salalah International Airport|Salalah|OM|مطار صلالة
OHS|L|Suhar International Airport|Suhar|OM|Majis;Sohar;Sohar Airport
BHV|M|Bahawalpur Airport|Bahawalpur|PK|
CJL|M|Chitral Airport|Chitral|PK|
DEA|M|Dera Ghazi Khan Airport|Dera Ghazi Khan|PK|
LYP|L|Faisalabad International Airport|Faisalabad|PK|
GWD|L|New Gwadar International Airport|Gurandani|PK|Feroz Khan Noon
GIL|M|Gilgit Airport|Gilgit|PK|
ISB|L|Islamabad International Airport|Attock|PK|
KHI|L|Jinnah International Airport|Karachi|PK|Drigh Road Airstrip;Quaid-E-Azam International Airport
LHE|L|Allama Iqbal International Airport|Lahore|PK|
MUX|L|Multan International Airport|Multan|PK|Multan Air Base
WNS|M|Shaheed Benazirabad Airport|Nawabashah|PK|
PEW|L|Bacha Khan International Airport|Peshawar|PK|Peshawar International Airport
UET|L|Quetta International Airport|Quetta|PK|
RYK|M|Shaikh Zaid Airport|Rahim Yar Khan|PK|Rahim Yar Khan Airport
KDU|L|Skardu International Airport|Skardu|PK|
SKZ|M|Begum Nusrat Bhutto International Airport Sukkur|Sukkur|PK|Sukkur Airport
SKT|L|Sialkot International Airport|Sialkot|PK|سیالکوٹ بین الاقوامی ہوائی اڈا
TUK|L|Turbat International Airport|Turbat|PK|
PZH|M|Zhob Airport|Fort Sandeman|PK|
BGW|L|Baghdad International Airport / New Al Muthana Air Base|Baghdad|IQ|Camp Sather;Saddam International Airport;Al Anbar Airport
EBL|L|Erbil International Airport|Arbil|IQ|Irbil;Kurdistan;فروکه‌خانه‌ی نيوده‌وله‌تی هه‌ولير
KIK|L|Kirkuk International Airport|Kirkuk|IQ|Kirkuk Air Base
BSR|L|Basra International Airport|Basra|IQ|Basrah
NJF|L|Al Najaf International Airport|Najaf|IQ|
ISU|M|Jalal Talabani International Airport|Sulaymaniyah|IQ|Kurd;Kurdish;Kurdistan
ALP|L|Aleppo International Airport|Aleppo|SY|مطار حلب الدولي
DAM|L|Damascus International Airport|Damascus|SY|مطار دمشق الدولي
KAC|M|Qamishli International Airport|Qamishli|SY|مطار القامشلي‎;Kamishly;Kamishly International Airport
LTK|M|Latakia International Airport|Latakia|SY|مطار الشهيد باسل الأسد الدولي;Hmeimim Air Base
DOH|L|Hamad International Airport|Doha|QA|New Doha International Airport;ハマド国際空港
ADE|L|Aden International Airport|Aden|YE|RAF Khormaksar
AAY|M|Al Ghaydah International Airport|Al Ghaydah|YE|
RIY|L|Riyan International Airport|Mukalla(Riyan)|YE|ريان المكلا الدولي;Riyan Mukalla International Airport
SAH|L|Sanaa International Airport|Sanaa|YE|
SCT|M|Socotra Airport|Mori|YE|Hadibu
GXF|L|Seiyun Hadhramaut International Airport|Seiyun|YE|
TAI|M|Taiz International Airport|Taiz|YE|Ganed Airport
BTI|M|Barter Island Long Range Radar Station Airport|Barter Island|US|
BET|M|Bethel Airport|Bethel|US|
BRW|M|Wiley Post Will Rogers Memorial Airport|Utqiaġvik|US|Barrow
CDB|M|Cold Bay Airport|Cold Bay|US|
CDV|M|Merle K (Mudhole) Smith Airport|Cordova|US|Cordova Mile 13
DRG|M|Deering Airport|Deering|US|
ADK|M|Adak Airport|Adak|US|
DLG|M|Dillingham Airport|Dillingham|US|
ADQ|M|Kodiak Airport|Kodiak|US|
DUT|M|Tom Madsen (Dutch Harbor) Airport|Unalaska|US|Dutch Harbor;Unalaska
EMK|M|Emmonak Airport|Emmonak|US|
ENA|M|Kenai Municipal Airport|Kenai|US|
FAI|M|Fairbanks International Airport|Fairbanks|US|
ABL|M|Ambler Airport|Ambler|US|
GAL|M|Edward G. Pitka Sr Airport|Galena|US|
GKN|M|Gulkana Airport|Gulkana|US|
GAM|M|Gambell Airport|Gambell|US|
GST|M|Gustavus Airport|Gustavus|US|
HCR|M|Holy Cross Airport|Holy Cross|US|
HSL|M|Huslia Airport|Huslia|US|
HNS|M|Haines Airport|Haines|US|
HOM|M|Homer Airport|Homer|US|
EGX|M|Egegik Airport|Egegik|US|
IAN|M|Bob Baker Memorial Airport|Kiana|US|
ILI|M|Iliamna Airport|Iliamna|US|
UTO|M|Indian Mountain LRRS Airport|Utopia Creek|US|
JNU|M|Juneau International Airport|Juneau|US|
AKN|M|King Salmon Airport|King Salmon|US|Naknek Air Force Base
AKP|M|Anaktuvuk Pass Airport|Anaktuvuk Pass|US|
KTN|M|Ketchikan International Airport|Ketchikan|US|
KLW|M|Klawock Airport|Klawock|US|
LUR|M|Cape Lisburne LRRS Airport|Cape Lisburne|US|
MCG|M|McGrath Airport|McGrath|US|
MRI|M|Merrill Field|Anchorage|US|
MYU|M|Mekoryuk Airport|Mekoryuk|US|
ANC|L|Ted Stevens Anchorage International Airport|Anchorage|US|Anchorage
ANI|M|Aniak Airport|Aniak|US|
ANV|M|Anvik Airport|Anvik|US|
OME|M|Nome Airport|Nome|US|
ORT|M|Northway Airport|Northway|US|
OTZ|M|Ralph Wien Memorial Airport|Kotzebue|US|
STG|M|St George Airport|St George|US|
PSG|M|Petersburg James A Johnson Airport|Petersburg|US|
PTH|M|Port Heiden Airport|Port Heiden|US|
PTU|M|Platinum Airport|Platinum|US|
NUI|M|Nuiqsut Airport|Nuiqsut|US|
ARC|M|Arctic Village Airport|Arctic Village|US|
RBY|M|Ruby Airport|Ruby|US|
SVA|M|Savoonga Airport|Savoonga|US|
SCC|M|Deadhorse Airport|Deadhorse|US|
SDP|M|Sand Point Airport|Sand Point|US|
SIT|M|Sitka Rocky Gutierrez Airport|Sitka|US|
SNP|M|St Paul Island Airport|St Paul Island|US|Pribilof
ATK|M|Atqasuk Edward Burnell Sr Memorial Airport|Atqasuk|US|
UNK|M|Unalakleet Airport|Unalakleet|US|
VDZ|M|Valdez Pioneer Field|Valdez|US|Valdez Number 2
WRG|M|Wrangell Airport|Wrangell|US|
AIN|M|Wainwright Airport|Wainwright|US|
YAK|M|Yakutat Airport|Yakutat|US|
FYU|M|Fort Yukon Airport|Fort Yukon|US|
ROP|L|Rota International Airport|Rota Island|MP|
SPN|M|Saipan International Airport|I Fadang, Saipan|MP|Francisco C. Ada
GUM|L|Antonio B. Won Pat International Airport|Hagåtña|GU|NAS Agana
TIQ|M|Francisco Manglona Borja / Tinian International Airport|Tinian Island|MP|
HNM|M|Hana Airport|Hana|US|
JHM|M|Kapalua Airport|Lahaina|US|
KOA|L|Ellison Onizuka Kona International Airport at Keāhole|Kailua-Kona|US|
LIH|L|Lihue Airport|Lihue, Kauai|US|
MKK|M|Molokai Airport|Kaunakakai|US|
MUE|M|Waimea Kohala Airport|Waimea (Kamuela)|US|
HNL|L|Daniel K. Inouye International Airport|Honolulu, Oahu|US|Hickam Air Force Base;Honolulu International;ダニエル・K・イノウエ国際空港;ホノルル空港
LNY|M|Lanai Airport|Lanai City|US|
OGG|L|Kahului International Airport|Kahului|US|
ITO|M|Hilo International Airport|Hilo|US|
MAJ|L|Marshall Islands International Airport|Majuro Atoll|MH|
KWA|M|Bucholz Army Air Field|Kwajalein|MH|
CXI|L|Cassidy International Airport|Kiritimati|KI|Christmas Island;Banana
PIZ|M|Point Lay LRRS Airport|Point Lay|US|
TKK|L|Chuuk International Airport|Weno Island|FM|Erhart Aten International Airport
PNI|M|Pohnpei International Airport|Pohnpei Island|FM|Ponape
ROR|L|Roman Tmetuchl International Airport|Babelthuap Island|PW|Babelthuap Airport;Palau International Airport
KSA|L|Kosrae International Airport|Okat|FM|Caroline Islands Airport
YAP|L|Yap International Airport|Yap Island|FM|
AWK|M|Wake Island Airfield|Wake Island|UM|
KNH|M|Kinmen Airport|Shang-I|TW|Shang Yi Airport;金門尚義機場;金门尚义机场;Jīnmén Shàngyì jīchǎng
LZN|M|Matsu Nangan Airport|Matsu (Nangan)|TW|
TTT|M|Taitung Airport|Taitung City|TW|Fengnian Airport;台東機場
KHH|L|Kaohsiung International Airport|Kaohsiung (Xiaogang)|TW|Siaogang International Airport;高雄國際航空站;小港國際機場
CYI|M|Chiayi Airport|Shuishang|TW|Shueishang Airport;嘉義航空站;水上機場
KYD|M|Lanyu Airport|Orchid Island|TW|Lanyu Auxiliary Station
RMQ|L|Taichung International Airport / Ching Chuang Kang Air Base|Taichung (Qingshui)|TW|臺中清泉崗機場
MFK|M|Matsu Beigan Airport|Matsu (Beigan)|TW|
TNN|L|Tainan International Airport / Tainan Air Base|Tainan (Rende)|TW|臺南機場;臺南航空站
MZG|L|Penghu Magong Airport|Huxi|TW|Magong;Makung
TSA|L|Taipei Songshan International Airport|Taipei (Songshan)|TW|Sungshan Airport;台北松山機場;臺北松山機場;松山空港;台北松山
TPE|L|Taiwan Taoyuan International Airport|Taoyuan|TW|Taoyuan County;Dayuan District. 臺灣桃園國際機場;桃園国際空港;桃園;桃園機場
HUN|L|Hualien Chiashan Airport|Hualien City|TW|花蓮機場
NRT|L|Narita International Airport|Narita|JP|Tokyo;Tokyo Narita Airport;New Tokyo International Airport;成田国際空港;成田空港;東京都;東京成田
MMJ|M|Shinshu-Matsumoto Airport|Matsumoto|JP|
IBR|L|Ibaraki Airport|Omitama|JP|Hyakuri;茨城空港
KIX|L|Kansai International Airport|Osaka|JP|関西国際空港;関西空港;関空
SHM|M|Nanki Shirahama Airport|Shirahama|JP|
UKB|L|Kobe Airport|Kobe|JP|神戸空港
TJH|M|Konotori Tajima Airport|Toyooka|JP|tajima;toyooka
OBO|M|Tokachi-Obihiro Airport|Obihiro|JP|
CTS|L|New Chitose Airport|Sapporo|JP|新千歳空港;新千歳空港
HKD|L|Hakodate Airport|Hakodate|JP|
KUH|M|Kushiro Airport|Kushiro|JP|
MMB|M|Memanbetsu Airport|Ōzora|JP|
SHB|M|Nakashibetsu Airport|Nakashibetsu|JP|
OKD|M|Sapporo Okadama Airport|Sapporo|JP|Sapporo;Okadama
WKJ|M|Wakkanai Airport|Wakkanai|JP|
AXJ|M|Amakusa Airport|Amakusa|JP|
IKI|M|Iki Airport|Iki|JP|
UBJ|M|Yamaguchi Ube Airport|Ube|JP|
TSJ|M|Tsushima Airport|Tsushima|JP|
MBE|M|Monbetsu Airport|Monbetsu|JP|
AKJ|M|Asahikawa Airport|Higashikagura|JP|
OIR|M|Okushiri Airport|Okushiri Island|JP|
RIS|M|Rishiri Airport|Rishiri|JP|
KUM|M|Yakushima Airport|Yakushima|JP|
FUJ|M|Fukue Airport|Goto|JP|Goto-Fukue;Goto Tsubaki
FUK|L|Fukuoka Airport|Fukuoka|JP|Itazuke Air Base;福岡空港
TNE|M|New Tanegashima Airport|Tanegashima|JP|
KOJ|L|Kagoshima Airport|Kagoshima|JP|鹿児島空港
KMI|L|Miyazaki Airport|Miyazaki|JP|
OIT|M|Oita Airport|Oita|JP|
KKJ|L|Kitakyushu Airport|Kitakyushu|JP|kitakyushu;kokuraminami
HSG|L|Kyushu Saga International Airport|Saga|JP|
KMJ|L|Kumamoto Airport|Kumamoto|JP|
NGS|L|Nagasaki Airport|Nagasaki|JP|
NGO|L|Chubu Centrair International Airport|Tokoname|JP|中部国際空港;セントレア
ASJ|M|Amami Airport|Amami|JP|
OKE|M|Okinoerabu Airport|Wadomari|JP|Okierabu
KKX|M|Kikai Airport|Kikai|JP|
TKN|M|Tokunoshima Airport|Amagi|JP|
NKM|M|Nagoya Airport / JASDF Komaki Air Base|Nagoya|JP|Komaki Airport;Nagoya Airfield;名古屋飛行場;Prefectural Nagoya Airport
KMQ|L|Komatsu Airport / JASDF Komatsu Air Base|Kanazawa|JP|小松空港
OKI|M|Oki Global Geopark Airport|Okinoshima|JP|oki;okinoshima;geopark;global;sekai
FSZ|L|Mount Fuji Shizuoka Airport|Makinohara / Shimada|JP|富士山静岡空港
TOY|M|Toyama Kitokito Airport|Toyama|JP|
NTQ|M|Noto Satoyama Airport|Wajima|JP|Noto;Wajima
HIJ|L|Hiroshima Airport|Hiroshima|JP|広島空港;広島空港
OKJ|L|Okayama Momotaro Airport|Okayama|JP|okayama
IZO|M|Izumo Enmusubi Airport|Izumo|JP|izumo;enmusubi;en-musubi
YGJ|M|Yonago Kitaro Airport / JASDF Miho Air Base|Yonago|JP|miho;yonago
IWK|M|Iwakuni Kintaikyo Airport|Iwakuni|JP|MCAS Iwakuni;Iwakuni Air Base
KCZ|L|Kochi Ryoma Airport|Nankoku|JP|Kochi;Nankoku
MYJ|L|Matsuyama Airport|Matsuyama|JP|
ITM|L|Osaka Itami International Airport|Osaka|JP|Itami;伊丹空港;大阪国際空港
TTJ|M|Tottori Sand Dunes Conan Airport|Tottori|JP|鳥取砂丘コナン空港;鳥取;コナン;Tottori Airport
TKS|L|Tokushima Awaodori Airport / JMSDF Tokushima Air Base|Tokushima|JP|Tokushima
TAK|L|Takamatsu Airport|Takamatsu|JP|
IWJ|M|Iwami Airport|Masuda|JP|
AOJ|L|Aomori Airport|Aomori|JP|
GAJ|M|Yamagata Airport|Higashine|JP|
SDS|M|Sado Airport|Sado|JP|
FKS|M|Fukushima Airport|Sukagawa|JP|福島空港
HNA|M|Iwate Hanamaki Airport|Hanamaki|JP|Morioka
AXT|M|Akita Airport|Akita|JP|
MSJ|M|Misawa Airport / Misawa Air Base|Misawa|JP|
KIJ|L|Niigata Airport|Niigata|JP|新潟空港;新潟
ONJ|M|Odate Noshiro Airport|Kitaakita|JP|
SDJ|L|Sendai Airport|Natori|JP|仙台空港
SYO|M|Shonai Airport|Shonai|JP|
HAC|M|Hachijojima Airport|Hachijojima|JP|
OIM|M|Oshima Airport|Izu Oshima|JP|
MYE|M|Miyakejima Airport|Miyakejima|JP|
HND|L|Tokyo Haneda International Airport|Tokyo|JP|Haneda;羽田空港;東京国際空港;東京;東京都
MWX|L|Muan International Airport|Muan (Piseo-ri)|KR|Gwangju;Mokpo;Muan
KWJ|M|Gwangju Airport|Gwangju|KR|
KUV|M|Gunsan Airport / Gunsan Air Base|Gunsan|KR|Kunsan
RSU|M|Yeosu Airport|Yeosu|KR|
WJU|M|Wonju Airport / Hoengseong Air Base (K-38/K-46)|Wonju|KR|Wonju;Hoengseong Air Base;K-38;K-46
YNY|L|Yangyang International Airport|Gonghang-ro|KR|Yangyang;Gonghang
CJU|L|Jeju International Airport|Jeju City|KR|
PUS|L|Gimhae International Airport|Busan|KR|김해국제공항;金海國際空港;Kimhae;Pusan;Busan Airport;金海国際空港;金海;김해
HIN|M|Sacheon Airport / Sacheon Air Base|Sacheon|KR|
USN|M|Ulsan Airport|Ulsan|KR|
ICN|L|Incheon International Airport|Seoul|KR|仁川国際空港;仁川;인천국제공항;인천
GMP|L|Seoul Gimpo International Airport|Seoul|KR|Kimpo;金浦空港;金浦;김포
KPO|M|Pohang Airport (G-815/K-3)|Pohang|KR|
TAE|L|Daegu International Airport|Daegu|KR|
CJJ|L|Cheongju International Airport|Cheongju|KR|Cheongju Air Base
OKA|L|Naha International Airport|Naha|JP|那覇空港;Naha Kūkō?;Naha AFB;那覇空港
ISG|M|New Ishigaki Airport|Ishigaki|JP|
UEO|M|Kumejima Airport|Kumejima|JP|
MMD|M|Minamidaito Airport|Minamidaito|JP|
MMY|M|Miyako Airport|Miyakojima|JP|
KTD|M|Kitadaito Airport|Kitadaitōjima|JP|
SHI|M|Shimojishima Airport|Miyakojima|JP|Miyako;Shimoji;Shimojijima
TRA|M|Tarama Airport|Tarama|JP|
RNJ|M|Yoron Airport|Yoron|JP|
OGN|M|Yonaguni Airport|Yonaguni|JP|
SFS|L|Subic Bay International Airport / Naval Air Station Cubi Point|Olongapo|PH|Paliparang Pandaigdig ng Look ng Subic;Naval Air Station Cubi Point
CRK|L|Clark International Airport / Clark Air Base|Mabalacat|PH|Diosdado Macapagal International Airport;Paliparang Pandaigdig ng Diosdado Macapagal;Pangyatung Sulapawan ning Clark;Pal
LAO|L|Laoag International Airport|Laoag City|PH|Gabu Airfield;Laoag Airfield
DRP|L|Bicol International Airport|Legazpi|PH|Daraga;Southern Luzon International Airport
MNL|L|Ninoy Aquino International Airport|Manila (Pasay)|PH|Manila International Airport;Jesus Villamor Air Base
CBO|M|Cotabato (Awang) Airport|Datu Odin Sinsuat|PH|Awang;Kutawatu
DVO|L|Francisco Bangoy International Airport|Davao|PH|Davao International Airport
BXU|M|Bancasi Airport|Butuan|PH|
DPL|M|Dipolog Airport|Dipolog|PH|
CGM|M|Camiguin Airport|Mambajao|PH|
JOL|M|Jolo Airport|Jolo|PH|
TWT|M|Sanga Sanga Airport|Bongao|PH|
OZC|M|Labo Airport|Ozamiz|PH|Barangay Labo;Ozamiz;Misamis Airfield
PAG|M|Pagadian Airport|Pagadian|PH|
GES|L|General Santos International Airport|General Santos|PH|Tambler Airport
SUG|M|Surigao Airport|Surigao City|PH|
CGY|L|Laguindingan International Airport|Laguindingan|PH|Cagayan de Oro
ZAM|L|Zamboanga International Airport|Zamboanga|PH|
TAG|L|Bohol-Panglao International Airport|Panglao|PH|
SJI|M|San Jose Airport|San Jose|PH|McGuire Field
WNP|M|Naga Airport|Naga|PH|
BSO|M|Basco Airport|Basco|PH|Irport nu Basco;Paliparang Basco;Pagtayaban ti Basco
TUG|M|Tuguegarao Airport|Tuguegarao City|PH|Tugegarao
VRC|M|Virac Airport|Virac|PH|
CYZ|M|Cauayan Airport|Cauayan City|PH|
TAC|M|Daniel Z. Romualdez Airport|Tacloban City|PH|Tacloban;Daniel Z. Romualdez;Naval Station Dioscoro Papa
BCD|L|Bacolod-Silay International Airport|Bacolod City|PH|
CYP|M|Calbayog Airport|Calbayog City|PH|
DGT|M|Sibulan Airport|Dumaguete City|PH|
MPH|M|Godofredo P. Ramos Airport|Caticlan|PH|Godofredo P. Ramos Airport
CRM|M|Catarman National Airport|Catarman|PH|
ILO|L|Iloilo International Airport|Cabatuan|PH|Iloilo City
MBT|M|Moises R. Espinosa Airport|Masbate|PH|Masbate;Moises R. Espinoza
KLO|L|Kalibo International Airport|Kalibo|PH|
CEB|L|Mactan Cebu International Airport|Cebu City/Lapu-Lapu City|PH|Mactan Air Base;Opon Airfield
PPS|L|Puerto Princesa International Airport / PAF Antonio Bautista Air Base|Puerto Princesa|PH|
RXS|M|Roxas Airport|Roxas City|PH|
TBH|M|Tugdan Airport|Tablas Island|PH|Romblon Airport;Alcantara;Barangay Tugdan;Tablas Airport
USU|M|Francisco B. Reyes (Busuanga) Airport|Coron|PH|Busuanga Airport
RSI|L|Red Sea International Airport|Hanak|SA|
PRA|M|General Urquiza Airport|Parana|AR|
ROS|L|Rosario Islas Malvinas International Airport|Rosario|AR|Fisherton Airport
SFN|M|Sauce Viejo Airport|Santa Fe|AR|
AEP|L|Aeroparque Jorge Newbery|Buenos Aires|AR|
COR|L|Ingeniero Aeronáutico Ambrosio L.V. Taravella International Airport|Cordoba|AR|Cordoba
EZE|L|Ezeiza International Airport - Ministro Pistarini|Buenos Aires (Ezeiza)|AR|Ezeiza International Airport
MDZ|L|Governor Francisco Gabrielli International Airport|Mendoza|AR|El Plumerillo International Airport
AFA|M|Suboficial Ay Santiago Germano Airport|San Rafael|AR|
CTC|M|Coronel Felipe Varela International Airport|Catamarca|AR|
SDE|M|Vicecomodoro Angel D. La Paz Aragonés Airport|Santiago del Estero|AR|
IRJ|M|Capitan V A Almonacid Airport|La Rioja|AR|
RHD|M|Termas de Río Hondo international Airport|Termas de Río Hondo|AR|
TUC|L|Teniente Benjamín Matienzo International Airport|San Miguel de Tucumán|AR|
UAQ|M|Domingo Faustino Sarmiento Airport|San Juan|AR|
LUQ|M|Brigadier Mayor D Cesar Raul Ojeda Airport|San Luis|AR|
CNQ|M|Corrientes Airport|Corrientes|AR|
RES|L|Resistencia International Airport|Resistencia|AR|
FMA|M|Formosa National Airport|Formosa|AR|Aeropuerto Nacional de Formosa
IGR|M|Cataratas Del Iguazú International Airport|Puerto Iguazu|AR|Iguaçu;Mayor Carlos Eduardo Krause Airport
PSS|M|Libertador Gral D Jose De San Martin Airport|Posadas|AR|
SLA|L|Martín Miguel de Güemes International Airport|Salta|AR|
JUJ|L|Gobernador Horacio Guzman International Airport|San Salvador de Jujuy|AR|
CRD|L|General Enrique Mosconi International Airport|Comodoro Rivadavia|AR|
EQS|M|Esquel Brigadier Antonio Parodi International Airport|Esquel|AR|
LHS|M|Las Heras Airport|Las Heras|AR|
REL|M|Almirante Marco Andres Zar Airport|Rawson|AR|Trelew Airport
VDM|M|Gobernador Castello Airport|Viedma / Carmen de Patagones|AR|
PMY|M|El Tehuelche Airport|Puerto Madryn|AR|
FTE|M|El Calafate - Commander Armando Tola International Airport|El Calafate|AR|
PUD|M|Puerto Deseado Airport|Puerto Deseado|AR|
RGA|M|Gobernador Ramón Trejo Noel International Airport|Rio Grande|AR|Hermes Quijada;Gobernador Ramón Trejo Noel
RGL|L|Piloto Civil Norberto Fernández International Airport|Rio Gallegos|AR|Brigadier General D. A. Parodi
USH|M|Ushuaia - Malvinas Argentinas International Airport|Ushuaia|AR|
PMQ|M|Perito Moreno Jalil Hamer Airport|Perito Moreno|AR|
BHI|M|Comandante Espora Airport|Bahía Blanca|AR|Bahía Blanca Airport
SST|M|Santa Teresita Airport|Santa Teresita|AR|
MDQ|M|Ástor Piazzola International Airport|Mar del Plata|AR|Brigadier General Bartolome De La Colina International Airport
NQN|L|Presidente Perón International Airport|Neuquén|AR|
NEC|M|Necochea Airport|Necochea|AR|
RSA|M|Santa Rosa Airport|Santa Rosa|AR|
BRC|L|Teniente Luis Candelaria International Airport|San Carlos de Bariloche|AR|Teniente Luis Candelaria
CPC|M|Aviador C. Campos Airport|Chapelco/San Martin de los Andes|AR|
JTC|M|Bauru/Arealva–Moussa Nakhal Tobias State Airport|Bauru|BR|
AQA|M|Araraquara Airport|Araraquara|BR|
AJU|M|Aracaju - Santa Maria Airport|Aracaju|BR|
AFL|M|Piloto Osvaldo Marques Dias Airport|Alta Floresta|BR|
ARU|M|Araçatuba Airport|Araçatuba|BR|Dario Guarita State Airport
AAX|M|Romeu Zema Airport|Araxá|BR|
BEL|L|Val de Cans/Júlio Cezar Ribeiro International Airport|Belém|BR|
BSB|L|Presidente Juscelino Kubitschek International Airport|Brasília|BR|
BVB|L|Atlas Brasil Cantanhede International Airport|Boa Vista|BR|Boa Vista International Airport
CAC|M|Coronel Adalberto Mendes da Silva Airport|Cascavel|BR|
CNF|L|Tancredo Neves International Airport|Belo Horizonte|BR|http://www.infraero.gov.br/usa/aero_prev_home.php?ai=207
CGR|M|Campo Grande Airport|Campo Grande|BR|
XAP|M|Serafin Enoss Bertaso Airport|Chapecó|BR|Chapecó Airport
CKS|M|Carajás Airport|Parauapebas|BR|
CAW|M|Bartolomeu Lisandro Airport|Campos dos Goytacazes|BR|
CMG|M|Corumbá International Airport|Corumbá|BR|
CWB|L|Curitiba-Afonso Pena International Airport|Curitiba|BR|
CXJ|M|Hugo Cantergiani Regional Airport|Caxias Do Sul|BR|Campo dos Bugres Airport;Caxias do Sul Airport
CGB|L|Várzea Grande–Marechal Rondon International Airport|Cuiabá|BR|
CZS|M|Cruzeiro do Sul Airport|Cruzeiro Do Sul|BR|
PPB|M|Presidente Prudente Airport|Presidente Prudente|BR|
MAO|L|Eduardo Gomes International Airport|Manaus|BR|
IGU|L|Cataratas International Airport|Foz do Iguaçu|BR|
FLN|L|Hercílio Luz International Airport|Florianópolis|BR|http://www.infraero.gov.br/usa/aero_prev_home.php?ai=228
FEN|M|Fernando de Noronha Airport|Fernando de Noronha|BR|
FOR|L|Pinto Martins International Airport|Fortaleza|BR|
GIG|L|Rio de Janeiro Galeão – Tom Jobim International Airport|Rio De Janeiro|BR|Galeão - Antônio Carlos Jobim International Airport
GYN|L|Santa Genoveva International Airport|Goiânia|BR|
GRU|L|São Paulo/Guarulhos–Governor André Franco Montoro International Airport|São Paulo|BR|Cumbica
GVR|M|Coronel Altino Machado Airport|Governador Valadares|BR|Governador Valadares Airport
ATM|M|Altamira Interstate Airport|Altamira|BR|
ITB|M|Itaituba Airport|Itaituba|BR|
IOS|M|Bahia - Jorge Amado Airport|Ilhéus|BR|
IPN|M|Usiminas Airport|Ipatinga|BR|Usiminas
IMP|M|Prefeito Renato Moreira Airport|Imperatriz|BR|
JJD|M|Comandante Ariston Pessoa Airport|Cruz|BR|Jericoacoara
JDF|M|Francisco de Assis Airport|Juiz de Fora|BR|Serrinha Airport
JPA|L|Presidente Castro Pinto International Airport|João Pessoa|BR|
JOI|M|Lauro Carneiro de Loyola Airport|Joinville|BR|
CPV|M|Presidente João Suassuna Airport|Campina Grande|BR|
VCP|L|Viracopos International Airport|Campinas|BR|
LAJ|M|Lages Airport|Lages|BR|Antônio Correia Pinto de Macedo Airport;Guarujá Federal Airport
LDB|M|Governor José Richa Airport|Londrina|BR|Londrina Airport
MAB|M|João Correa da Rocha Airport|Marabá|BR|Marabá Airport
MGF|M|Regional de Maringá - Sílvio Name Júnior Airport|Maringá|BR|SBMH.
MOC|M|Mário Ribeiro Airport|Montes Claros|BR|Montes Claros Airport
MII|M|Frank Miloye Milenkowichi–Marília State Airport|Marília|BR|Marília Airport
MCZ|L|Zumbi dos Palmares International Airport|Maceió|BR|
MCP|M|Macapá - Alberto Alcolumbre International Airport|Macapá|BR|
MVF|M|Dix-Sept Rosado Airport|Mossoró|BR|Mossoró Airport
MNX|M|Manicoré Airport|Manicoré|BR|
NVT|L|Ministro Victor Konder International Airport|Navegantes|BR|
GEL|M|Santo Ângelo Airport|Santo Ângelo|BR|
POA|L|Porto Alegre-Salgado Filho International Airport|Porto Alegre|BR|
PHB|M|Parnaíba - Prefeito Doutor João Silva Filho International Airport|Parnaíba|BR|Santos Dumont Airport
PFB|M|Lauro Kurtz Airport|Passo Fundo|BR|
PGZ|M|Ponta Grossa Airport - Comandante Antonio Amilton Beraldo|Ponta Grossa|BR|
PMW|M|Brigadeiro Lysias Rodrigues Airport|Palmas|BR|
PET|M|João Simões Lopes Neto International Airport|Pelotas|BR|Pelotas Airport
PNZ|M|Senador Nilo Coelho Airport|Petrolina|BR|
PMG|M|Ponta Porã Airport|Ponta Porã|BR|
BPS|L|Porto Seguro International Airport|Porto Seguro|BR|
PVH|L|Governador Jorge Teixeira de Oliveira International Airport|Porto Velho|BR|
RBR|L|Rio Branco-Plácido de Castro International Airport|Rio Branco|BR|
ROO|M|Maestro Marinho Franco Airport|Rondonópolis|BR|Rondonópolis Airport
REC|L|Recife/Guararapes - Gilberto Freyre International Airport|Recife|BR|Ibura
SDU|L|Santos Dumont Airport|Rio de Janeiro|BR|
RAO|M|Leite Lopes Airport|Ribeirão Preto|BR|
NAT|L|Rio Grande do Norte/São Gonçalo do Amarante–Governador Aluízio Alves International Airport|Natal|BR|Greater Natal International Airport;Augusto Severo International Airport
SJK|M|Professor Urbano Ernesto Stumpf Airport|São José Dos Campos|BR|
SLZ|L|Marechal Cunha Machado International Airport|São Luís|BR|
RIA|M|Santa Maria Airport|Santa Maria|BR|
STM|M|Santarém - Maestro Wilson Fonseca International Airport|Santarém|BR|
CGH|L|Congonhas–Deputado Freitas Nobre Airport|São Paulo|BR|
SJP|M|Prof. Eribelto Manoel Reino State Airport|São José do Rio Preto|BR|São José do Rio Preto Airport
SSA|L|Deputado Luiz Eduardo Magalhães International Airport|Salvador|BR|Dois de Julho
TMT|M|Trombetas Airport|Oriximiná|BR|Porto Trombetas
THE|M|Senador Petrônio Portela Airport|Teresina|BR|
TFF|M|Tefé Airport|Tefé|BR|
TBT|M|Tabatinga International Airport|Tabatinga|BR|
TUR|M|Tucuruí Airport|Tucuruí|BR|
SJL|M|São Gabriel da Cachoeira Airport|São Gabriel da Cachoeira|BR|Uaupés
PAV|M|Paulo Afonso Airport|Paulo Afonso|BR|
URG|M|Rubem Berta Airport|Uruguaiana|BR|Ruben Berta
UDI|M|Ten. Cel. Aviador César Bombonato Airport|Uberlândia|BR|
UBA|M|Mário de Almeida Franco Airport|Uberaba|BR|
BVH|M|Brigadeiro Camarão Airport|Vilhena|BR|Vilhena Airport
VIX|L|Eurico de Aguiar Salles International Airport|Vitória|BR|Goiabeiras Airport
IZA|M|Presidente Itamar Franco Airport|Juiz de Fora|BR|Zona da Mata Regional Airport;Juiz de Fora Airport
ARI|M|Chacalluta International Airport|Arica|CL|
CPO|M|Desierto de Atacama Airport|Copiapo|CL|
BBA|M|Balmaceda Airport|Balmaceda|CL|
CJC|M|El Loa Airport|Calama|CL|
PUQ|L|President Carlos Ibáñez International Airport|Punta Arenas|CL|
IQQ|L|Diego Aracena International Airport|Iquique|CL|
SCL|L|Comodoro Arturo Merino Benítez International Airport|Santiago|CL|
ESR|M|Ricardo García Posada Airport|El Salvador|CL|
ANF|L|Andrés Sabella Gálvez International Airport|Antofagasta|CL|Cerro Moreno Airport
CCP|L|Carriel Sur International Airport|Concepcion|CL|
IPC|L|Mataveri International Airport|Isla De Pascua|CL|Rapa Nui;Easter Island;Isla de Pascua Airport
ZOS|M|Cañal Bajo Carlos Hott Siebert Airport|Osorno|CL|
PNT|M|Lieutenant Julio Gallardo Airport|Puerto Natales|CL|
ZCO|L|La Araucanía International Airport|Temuco|CL|
LSC|M|La Florida Airport|La Serena-Coquimbo|CL|
PMC|L|El Tepual International Airport|Puerto Montt|CL|
ZAL|M|Pichoy Airport|Valdivia|CL|
OCC|M|Francisco De Orellana Airport|Coca|EC|
CUE|M|Mariscal Lamar Airport|Cuenca|EC|
GPS|M|Seymour Galapagos Ecological Airport|Isla Baltra|EC|
GYE|L|José Joaquín de Olmedo International Airport|Guayaquil|EC|Simon Bolivar International Airport
LTX|M|Cotopaxi International Airport|Latacunga|EC|Latacunga;Vulcano;Ecuador;Cargo;Long runway;Height
XMS|M|Coronel E Carvajal Airport|Macas|EC|
MEC|M|Eloy Alfaro International Airport|Manta|EC|
UIO|L|Mariscal Sucre International Airport|Quito|EC|Nuevo Aeropuerto Internacional Mariscal Sucre
ETR|M|Santa Rosa - Artillery Colonel Victor Larrea International Airport|Santa Rosa|EC|Machala International Airport
SNC|L|General Ulpiano Paez International Airport|Salinas/La Libertad|EC|
ESM|L|Carlos Concha Torres International Airport|Tachina|EC|General Rivadeneira
TUA|M|Lieutenant Colonel Luis A. Mantilla International Airport|Tulcán|EC|Teniente Coronel Luis A. Mantilla
ASU|L|Silvio Pettirossi International Airport|Asunción|PY|Luque;Stroessner;Aeropuerto Internacional Silvio Pettirossi
ENO|L|Teniente Ramon A. Ayub Gonzalez International Airport|Encarnación|PY|Aeropuerto Internacional Tte. Amin Ayub González
AGT|L|Guaraní International Airport|Ciudad del Este|PY|Aeropuerto Internacional Guaraní
AXM|M|El Eden Airport|Armenia|CO|
PUU|M|Tres De Mayo Airport|Puerto Asís|CO|
BGA|M|Palonegro Airport|Bucaramanga|CO|
BOG|L|El Dorado International Airport|Bogota|CO|Cundinamarca
BAQ|L|Ernesto Cortissoz International Airport|Barranquilla|CO|
BSC|M|José Celestino Mutis Airport|Bahía Solano|CO|
BUN|M|Gerardo Tobar López Airport|Buenaventura|CO|
CUC|M|Camilo Daza International Airport|Cúcuta|CO|
CTG|L|Rafael Nuñez International Airport|Cartagena|CO|
CLO|L|Alfonso Bonilla Aragon International Airport|Cali|CO|Palmaseca International;02-20
TCO|M|La Florida Airport|Tumaco|CO|
CZU|M|Las Brujas Airport|Corozal|CO|
EJA|M|Yariguíes Airport|Barrancabermeja|CO|
FLA|M|Gustavo Artunduaga Paredes Airport|Florencia|CO|
GPI|M|Guapi Airport|Guapi|CO|Juan Casiano
IBE|M|Perales Airport|Ibagué|CO|
IPI|M|San Luis Airport|Ipiales|CO|
APO|M|Antonio Roldán Betancur Airport|Carepa|CO|
LET|M|Alfredo Vásquez Cobo International Airport|Leticia|CO|
EOH|M|Enrique Olaya Herrera Airport|Medellín|CO|
MTR|M|Los Garzones Airport|Montería|CO|
MVP|M|Fabio Alberto Leon Bentley Airport|Mitú|CO|
MZL|M|La Nubia Airport|Manizales|CO|
NVA|M|Benito Salas Airport|Neiva|CO|La Manguita
PCR|M|German Olano Airport|Puerto Carreño|CO|Puerto Carreño Airport
PDA|M|Obando Cesar Gaviria Trujillo Airport|Puerto Inírida|CO|
PEI|M|Matecaña International Airport|Pereira|CO|
PPN|M|Guillermo León Valencia Airport|Popayán|CO|
PSO|M|Antonio Nariño Airport|Chachagüí|CO|Pasto
PVA|M|El Embrujo Airport|Providencia|CO|
MDE|L|Jose Maria Córdova International Airport|Medellín|CO|
RCH|M|Almirante Padilla Airport|Riohacha|CO|
SJE|M|Jorge E. Gonzalez Torres Airport|San José Del Guaviare|CO|
SMR|M|Simón Bolívar International Airport|Santa Marta|CO|
ADZ|L|Gustavo Rojas Pinilla International Airport|San Andrés|CO|
SVI|M|Eduardo Falla Solano Airport|San Vicente Del Caguán|CO|
TME|M|Gustavo Vargas Airport|Tame|CO|
AUC|M|Santiago Perez Airport|Arauca|CO|
UIB|M|El Caraño Airport|Quibdó|CO|
VUP|M|Alfonso López Pumarejo Airport|Valledupar|CO|
VVC|M|Vanguardia Airport|Villavicencio|CO|
EYP|M|El Alcaravan - Yopal Airport|Yopal|CO|
SRE|L|Alcantarí International Airport|Sucre|BO|Yamparaez
CBB|L|Jorge Wilsterman International Airport|Cochabamba|BO|
CIJ|M|Capitán Aníbal Arab Airport|Cobija|BO|
SRZ|M|El Trompillo Airport|Santa Cruz|BO|
GYA|M|Guayaramerín Airport|Guayaramerín|BO|
LPB|L|El Alto International Airport|La Paz / El Alto|BO|
ORU|L|Juan Mendoza International Airport|Oruro|BO|
PSZ|M|Capitán Av. Salvador Ogaya G. airport|Puerto Suárez|BO|
RIB|M|Capitán Av. Selin Zeitun Lopez Airport|Riberalta|BO|
TJA|M|Capitan Oriel Lea Plaza Airport|Tarija|BO|
TDD|M|Teniente Av. Jorge Henrich Arauz Airport|Trinidad|BO|
UYU|L|Joya Andina International Airport|Quijarro|BO|
VVI|L|Viru Viru International Airport|Santa Cruz|BO|
PBM|L|Johan Adolf Pengel International Airport|Paramaribo|SR|Zandery;Zanderij;JAP International Airport;JAPI Airport;JAPIA;ZY Airport
CAY|L|Cayenne – Félix Eboué Airport|Matoury|GF|Cayenne-Rochambeau;Matoury
MPY|M|Maripasoula Airport|Maripasoula|GF|
LDX|M|Saint-Laurent-du-Maroni Airport|Saint-Laurent-du-Maroni|GF|
PCL|L|Cap FAP David Abenzur Rengifo International Airport|Pucallpa|PE|
CHM|M|FAP Lieutenant Jaime Andres de Montreuil Morales Airport|Chimbote|PE|
CIX|L|Capitán FAP José A. Quiñones González International Airport|Chiclayo|PE|
AYP|M|Air Force Colonel Alfredo Mendivil Duarte Airport|Ayacucho|PE|Coronel FAP Alfredo Mendivil Duarte
LIM|L|Jorge Chávez International Airport|Lima|PE|
JAE|M|Shumba Airport|Jaén|PE|
JAU|M|Francisco Carle Airport|Jauja|PE|
JUL|L|Inca Manco Capac International Airport|Juliaca|PE|
CJA|M|Mayor General FAP Armando Revoredo Iglesias Airport|Cajamarca|PE|
ILQ|M|General Jorge Fernandez Maldon Airport|Ilo|PE|
TBP|M|Captain Pedro Canga Rodríguez International Airport|Tumbes|PE|Capitan FAP Pedro Canga Rodriguez
YMS|M|Moises Benzaquen Rengifo Airport|Yurimaguas|PE|
HUU|M|Alferez Fap David Figueroa Fernandini Airport|Huánuco|PE|
CHH|M|Chachapoyas Airport|Chachapoyas|PE|
IQT|L|Coronel FAP Francisco Secada Vignetta International Airport|Iquitos|PE|
AQP|L|Rodríguez Ballón International Airport|Arequipa|PE|
TRU|L|Capitán FAP Carlos Martínez de Pinillos International Airport|Trujillo|PE|
TPP|M|Cadete FAP Guillermo Del Castillo Paredes Airport|Tarapoto|PE|
TCQ|M|Coronel FAP Carlos Ciriani Santa Rosa International Airport|Tacna|PE|
PEM|M|Padre Aldamiz International Airport|Puerto Maldonado|PE|Puerto Maldonado International Airport
PIU|M|PAF Captain Guillermo Concha Iberico International Airport|Piura|PE|
TYL|M|Captain Victor Montes Arias International Airport|Talara|PE|Capitan FAP Victor Montes Arias
NZC|M|Maria Reiche Neuman Airport|Nazca|PE|
CUZ|L|Alejandro Velasco Astete International Airport|Cusco|PE|
PDP|M|Capitan Corbeta CA Curbelo International Airport|Punta del Este|UY|
MVD|L|Carrasco General Cesáreo L. Berisso International Airport|Ciudad de la Costa|UY|Montevideo
RVY|M|Pres. Gral. Óscar D. Gestido Binational Airport|Rivera/Santana do Livramento|UY|Santana do Livramento;Cerro Chapeu International Airport
BLA|L|General José Antonio Anzoategui International Airport|Barcelona|VE|Barcelona;Puero La Cruz;Lecheria
BNS|M|Barinas Airport|Barinas|VE|
BRM|L|Jacinto Lara International Airport|Barquisimeto|VE|
CAJ|M|Canaima Airport|Canaima|VE|
CUP|M|General Francisco Bermúdez Airport|Carúpano|VE|
CZE|M|José Leonardo Chirinos Airport|Coro|VE|
CUM|M|Antonio José de Sucre Airport|Cumaná|VE|
LSP|M|Josefa Camejo International Airport|Paraguaná|VE|
MAR|L|La Chinita International Airport|Maracaibo|VE|
PMV|L|Del Caribe Santiago Mariño International Airport|Isla Margarita|VE|
CCS|L|Maiquetía Simón Bolívar International Airport|Maiquetía|VE|Caracas
MUN|M|José Tadeo Monagas International Airport|Maturín|VE|
PZO|L|General Manuel Carlos Piar International Airport|Guyana City|VE|
SVZ|M|Juan Vicente Gómez International Airport|San Antonio del Tachira|VE|
SNV|M|Santa Elena de Uairén Airport|Santa Elena de Uairén|VE|
STD|M|Mayor Buenaventura Vivas International Airport|Santo Domingo|VE|
SOM|M|San Tomé Airport|El Tigre|VE|Don Edmundo Barrios;San José de Guanipa
VLN|L|Arturo Michelena International Airport|Valencia|VE|
VIG|M|Juan Pablo Pérez Alfonso Airport|El Vigía|VE|
VLV|M|Dr. Antonio Nicolás Briceño Airport|Valera|VE|
AUX|M|Araguaína Airport|Araguaína|BR|
GEO|L|Cheddi Jagan International Airport|Georgetown|GY|Atkinson AFB. Timehri Intl
OGL|M|Eugene F. Correia International Airport|Ogle|GY|
KAI|M|Kaieteur Airport|Kaieteur Falls|GY|
LTM|M|Lethem Airport|Lethem|GY|
ANU|L|V. C. Bird International Airport|Osbourn|AG|St. John's
BGI|L|Grantley Adams International Airport|Bridgetown|BB|Seawell
DCF|M|Canefield Airport|Canefield|DM|
DOM|M|Douglas-Charles Airport|Marigot|DM|Melville Hall
FDF|L|Martinique Aimé Césaire International Airport|Fort-de-France|MQ|Le Lamentin Airport
SFG|M|Grand Case-l'Espérance Airport|Grand Case|MF|Aérodrome de Grand-Case Espérance;Saint-Martin
SBH|M|St. Jean Airport|Gustavia|BL|Gustaf III Rémy de Haenen;Saint Barthélemy Airport;Saint-Jean;Aérodrome de St Jean;Saint Barth;St. Barts
GBJ|M|Marie-Galante Airport|Grand-Bourg|GP|Marie Galante
PTP|L|Maryse Condé International Airport|Pointe-à-Pitre|GP|Le Raizet;Les Abymes
GND|L|Maurice Bishop International Airport|Saint George's|GD|Point Salines
STT|L|Cyril E. King Airport|Charlotte Amalie|VI|Harry S. Truman Airport
STX|M|Henry E. Rohlsen Airport|Christiansted|VI|St Croix
BQN|M|Rafael Hernández International Airport|Aguadilla|PR|Ramey
CPX|M|Benjamin Rivera Noriega Airport|Culebra|PR|Culebra Airport
SIG|M|Fernando Luis Ribas Dominicci Airport|San Juan|PR|Isla Grande
MAZ|M|Eugenio Maria De Hostos Airport|Mayaguez|PR|
PSE|M|Mercedita International Airport|Ponce|PR|
NRR|M|José Aponte de la Torre Airport|Ceiba|PR|Ceiba International Airport;NAS Roosevelt Roads
SJU|L|Luis Munoz Marin International Airport|San Juan|PR|Isla Verde
VQS|M|Antonio Rivera Rodriguez Airport|Vieques|PR|
SKB|L|Robert L. Bradshaw International Airport|Basseterre|KN|
NEV|M|Vance W. Amory International Airport|Charlestown|KN|Nevis;Bambooshay Airport;Newcastle Airport
SLU|M|George F. L. Charles Airport|Castries|LC|Vigie Airport
UVF|L|Hewanorra International Airport|Vieux Fort|LC|
BKN|M|Balkanabat International Airport|Balkanabat|TM|Аэродром Джебел;Jebel Airport
AUA|L|Queen Beatrix International Airport|Oranjestad|AW|Playa;Dakota Field
BON|L|Flamingo International Airport|Kralendijk|BQ|Bonaire
CUR|L|Hato International Airport|Willemstad|CW|Curaçao
EUX|M|F. D. Roosevelt Airport|Oranjestad|BQ|
SXM|L|Princess Juliana International Airport|Sint Maarten|SX|Saint Martin;Maho Beach;Simpson Bay
SAB|M|Juancho E. Yrausquin Airport|Zion's Hill|BQ|The Bottom;Saba
AXA|M|Clayton J. Lloyd International Airport|The Valley|AI|Wallblake Airport
MNI|L|John A. Osborne Airport|Gerald's Park|MS|Gerald's Airport;Brades
TAB|L|A.N.R. Robinson International Airport|Scarborough|TT|Tobago-Crown Point Airport
POS|L|Piarco International Airport|Port of Spain|TT|
EIS|L|Terrance B. Lettsome International Airport|Beef Island|VG|Beef Island Airport;Road Town
VIJ|M|Virgin Gorda Airport|Spanish Town|VG|
SVD|L|Argyle International Airport|Kingstown|VC|
BQU|M|J F Mitchell Airport|Bequia|VC|
CIW|M|Canouan Airport|Canouan|VC|
MQS|M|Mustique Airport|Lovell|VC|
UNI|M|Union Island International Airport|Union Island|VC|
BDA|L|L.F. Wade International Airport|Hamilton|BM|Kindley Air Force Base;Fort Bell Army Airfield;NAS Bermuda;Naval Air Station Bermuda
ALA|L|Almaty International Airport|Almaty|KZ|Alma Ata
BXH|M|Balkhash Airport|Balkhash|KZ|Balqash
TDK|M|Taldykorgan Airport|Taldykorgan|KZ|Taldy Kurgan Airport;Taldy Kurgan Northeast Airport;Аэропорт Талды-Курган
NQZ|L|Nursultan Nazarbayev International Airport|Astana|KZ|Astana Airport
KOV|L|Kokshetau International Airport|Kokshetau|KZ|KOKCHETAV TROFIMOVKA
PPK|L|Petropavl International Airport|Petropavl|KZ|
DMB|L|Taraz International Airport|Taraz|KZ|Aulie Ata;Jambyl
BSZ|L|Manas International Airport|Bishkek|KG|Manas Air Force Base
OSS|L|Osh International Airport|Osh|KG|
IKG|M|Karakol International Airport|Karakol|KG|Przhevalsk Airport
CIT|L|Shymkent International Airport|Shymkent|KZ|Chimkent Airport;Аэропорт Шымкент;Аэропорт Чимкент
HSA|L|Hazrat Sultan International Airport|Turkıstan|KZ|
DZN|L|Zhezkazgan National Airport|Zhezkazgan|KZ|УАКД;Жезказган;Dzhezkazgan South
KGF|L|Sary-Arka Airport|Karaganda|KZ|
BXY|L|Baikonur Krayniy International Airport|Baikonur|KZ|Krayniy Airport;Аэропорт Крайний
KZO|L|Korkyt Ata International Airport|Kyzylorda|KZ|Kyzylorda Southwest
URA|L|Manshuk Mametova International Airport|Uralsk|KZ|Podstepnyy;Uralsk International Airport;Oral Ak Zhol Airport
UKK|L|Oskemen International Airport|Ust-Kamenogorsk (Oskemen)|KZ|Ust-Kamennogorsk Airport;Аэропорт Усть-Каменногорск
PWQ|L|Pavlodar International Airport|Pavlodar|KZ|Pavlodar South
PLX|L|Semei International Airport|Semey|KZ|Semipalatinsk Airport;Semey International Airport
SCO|L|Aktau International Airport|Aktau|KZ|Akshukyr
GUW|L|Atyrau International Airport|Atyrau|KZ|
AKX|L|Aktobe International Airport|Aktobe|KZ|Aktyubinsk Airport;Aktubinsk Airport;Аэропорт Актюбинск
KSN|L|Kostanay International Airport|Kostanay|KZ|
GYD|L|Heydar Aliyev International Airport|Baku|AZ|Bina International Airport;Heydər Əliyev adına beynəlxalq hava limanı;Gaydar Aliyev
GNJ|L|Ganja International Airport|Ganja|AZ|Kirovabad;Gyandzha Airport;Аэропорт Гянджа;Ganca;Gəncə
NAJ|L|Nakhchivan International Airport|Nakhchivan|AZ|Nakhichevan Airport;Аэропорт Нахичевань
GBB|M|Gabala International Airport|Gabala|AZ|Qəbələ;Qabala
LHL|M|Lachin International Airport|Lachin|AZ|
IKU|L|Issyk-Kul International Airport|Tamchy|KG|Issyk-Kul Airport;Chok-Tal Airport;Аэропорт Тамчы;Аэропорт Иссык-Куль;Аэропорт Чок-Тал
LWN|L|Shirak International Airport|Gyumri|AM|
EVN|L|Zvartnots International Airport|Yerevan|AM|Erevan Airport;Erivan Airport;Аэропорт Звартноц;Аэропорт Ереван
YKS|L|Platon Oyunsky Yakutsk International Airport|Yakutsk|RU|УЕЕЕ;ЬЕЕЕ;Якутск
NER|M|Chulman Airport|Neryungri|RU|Neryungri Airport;Аэропорт Чульман;Аэропорт Нерюнгри
MQJ|M|Moma Airport|Khonuu|RU|Аэропорт Мома
OLZ|M|Olyokminsk Airport|Olyokminsk|RU|Olekminsk Airport;Аэропорт Олёкминск;Аэропорт Олекминск;УЕМО
USR|M|Ust-Nera Airport|Ust-Nera|RU|УЕМТ;Аэропорт Усть-Нера
VYI|M|Vilyuisk Airport|Vilyuisk|RU|УЕНВ;Вилюйск
ULK|M|Lensk Airport|Lensk|RU|УЕРЛ;Ленcк
PYJ|M|Polyarny Airport|Yakutia|RU|УЕРП;Аэропорт Полярный;Alrosa;Kimberlite;Diamonds
MJZ|M|Mirny Airport|Mirny|RU|
SYS|M|Saskylakh Airport|Saskylakh|RU|УЕРС;Аэропорт Саскылах
SEK|M|Srednekolymsk Airport|Srednekolymsk|RU|УЕСК;Среднеколымск
CKH|M|Chokurdakh Airport|Chokurdah|RU|Chokurdah Airport;Cokurdah Airport;Аэропорт Чокурдах
CYX|M|Cherskiy Airport|Cherskiy|RU|УЕСС;Chersky Airport;Аэропорт Черский
IKS|M|Tiksi Airport|Tiksi|RU|УЕСТ;ЬЕСТ;Аеропорт Тикси
ZKP|M|Zyryanka Airport|Zyryanka|RU|УЕСУ;Аэропорт Зырянка
ZIX|M|Zhigansk Airport|Zhigansk|RU|УЕЖЖ;Аэропорт Жиганск
KHX|M|Savannah Airstrip|Kihihi|UG|Kihihi Airstrip
KUT|L|David the Builder Kutaisi International Airport|Kopitnari|GE|Kopitnari
BUS|L|Alexander Kartveli Batumi International Airport|Batumi|GE|Batumi;batumi;Black Sea
SUI|L|Vladislav Ardzinba Sukhum International Airport|Sukhumi|GE|Babushara Airport;Sukhumi Dranda;Sukhumi Babushara
TBS|L|Tbilisi International Airport|Tbilisi|GE|თბილისის საერთაშორისო აეროპორტი
BQS|M|Ignatyevo Airport|Blagoveschensk|RU|УХББ;Blagoveschensk Airport;Blagoveshchensk Airport;Аэропорт Игнатьево;Аэропорт Благовещенск
KHV|M|Khabarovsk Novy Airport|Khabarovsk|RU|Аэропорт Хабаровск-Новый
KXK|M|Komsomolsk-on-Amur Airport|Komsomolsk-on-Amur|RU|УХКК;Komsomolsk-na-Amure Airport;Khurba Airport;Аэропорт Комсомольск-на-Амуре;Аэропорт Хурба
DYR|M|Ugolny Yuri Ryktheu Airport|Anadyr|RU|УХМА;Угольный;Аnadyr Airport;Аэропорт Анадырь
KPW|M|Keperveem Airport|Keperveem|RU|Keperveyem Airport;Аэропорт Кепервеем
GDX|M|Sokol Airport|Magadan|RU|
PWE|M|Pevek Airport|Apapelgino|RU|УХМП;Аэропорт Певек
NLI|M|Nikolayevsk-na-Amure Airport|Nikolayevsk-na-Amure Airport|RU|Nikolaevsk-na-Amure Airport;Nikolayevsk-on-Amur Airport;Аэропорт Николаевск-на-Амуре
OHO|M|Okhotsk Airport|Okhotsk|RU|
PKC|L|Yelizovo Airport|Petropavlovsk-Kamchatsky|RU|УХПП;Елизово;ПРЛ;Elizovo
UUS|L|Yuzhno-Sakhalinsk International Airport|Yuzhno-Sakhalinsk|RU|УХСС;Аэропорт Южно-Сахалинск;Khomutovo;Khomutovo International Airport
VVO|L|Vladivostok International Airport|Artyom|RU|Vladivostok-Knevichi Airport
HTA|L|Chita-Kadala International Airport|Chita|RU|
BTK|M|Bratsk Airport|Bratsk|RU|УИББ;Аэропорт Братск
IKT|L|Irkutsk International Airport|Irkutsk|RU|УИИИ;ЬИИИ;Иркутск
UKX|M|Ust-Kut Airport|Ust-Kut|RU|УИТТ;Аэропорт Усть-Кут
UUD|L|Baikal International Airport|Ulan Ude|RU|Mukhino Airport;Ulan-Ude Airport
ARH|M|Talagi Airport|Archangelsk|RU|Арха́нгельск;Archangel
NNM|M|Naryan Mar Airport|Naryan Mar|RU|Нарья́н-Мар
AMV|M|Amderma Airport|Amderma|RU|УЛДД;ЬЛДД;Амдерма;АМД
KSZ|M|Kotlas Airport|Kotlas|RU|Аэропорт Котлас
LED|L|Pulkovo Airport|St. Petersburg|RU|Аэропо́рт Пу́лково;Leningrad;Shosseynaya Airport;Saint Petersburg;Petrograd
MMK|L|Emperor Nicholas II Murmansk Airport|Murmansk|RU|Аэропо́рт Му́рманска им. Николая II or Аэропорт Мурмаши;Мурманск
PKV|M|Princess Olga Pskov International Airport|Pskov|RU|УЛОО;ЬЛОО;Псков /Кресты
PES|M|Petrozavodsk Airport|Petrozavodsk|RU|УЛПБ;ЬЛПБ;Besovets Airport;Аэропорт Петрозаводск;Аэропорт Бесовец
CEE|M|Cherepovets Airport|Cherepovets|RU|УЛВЦ;Череповец
VUS|M|Velikiy Ustyug Airport|Velikiy Ustyug|RU|Аэропорт Великий Устюг
BQT|L|Brest International Airport|Brest|BY|Аэропорт Брест
GME|M|Gomel Airport|Gomel|BY|
KGD|L|Khrabrovo Airport|Kaliningrad|RU|УМКК;Храброво
MSQ|L|Minsk National Airport|Minsk|BY|Нацыянальны аэрапорт;Minsk 2 Airport
MVQ|M|Mogilev Airport|Mogilev|BY|
ABA|L|Abakan International Airport|Abakan|RU|УНАА;Абакан
BAX|L|Barnaul Gherman Titov International Airport|Barnaul|RU|Аэропорт Барнаул;Barnaul West;Mikhaylovka;Novomikhaylovka
KEJ|L|Alexei Leonov Kemerovo International Airport|Kemerovo|RU|
EIE|M|Yeniseysk Airport|Yeniseysk|RU|Yeniseisk Airport;Аэропорт Енисейск
VEO|M|Severo-Yeniseysk Airport|Severo-Yeniseysk|RU|Severo-Eniseisk Airport;Аэропорт Северо-Енисейск
VAQ|M|Vanavara Airport|Vanavara|RU|Аэропорт Ванавара
KJA|L|Krasnoyarsk International Airport|Krasnoyarsk|RU|Yemelyanovo
KCY|M|Krasnoyarsk Cheremshanka Airport|Krasnoyarsk|RU|Аэропорт Черемшанка
KYZ|M|Kyzyl Airport|Kyzyl|RU|
OVB|L|Novosibirsk Tolmachevo Airport|Novosibirsk|RU|
OMS|L|Omsk Central Airport|Omsk|RU|Omsk Tsentralny Airport
TOF|L|Tomsk Kamov Airport|Tomsk|RU|Bogashevo Airport
NOZ|M|Spichenkovo Airport|Novokuznetsk|RU|
HTG|M|Khatanga Airport|Khatanga|RU|
IAA|M|Igarka Airport|Igarka|RU|
NSK|L|Alykel International Airport|Norilsk|RU|
GDZ|M|Gelendzhik Airport|Gelendzhik|RU|Аэропорт Геленджик
KRR|L|Krasnodar Pashkovsky International Airport|Krasnodar|RU|Pashkovskiy Airport;Pashkovsky Airport
GRV|L|Akhmat Kadyrov Grozny International Airport|Grozny|RU|Grozny North;Grozny Severny;Grozny;Аэропорт Грозный Северный;Аэропорт Грозный
MCX|L|Makhachkala Uytash International Airport|Makhachkala|RU|
MRV|L|Mineralnye Vody Airport|Mineralnyye Vody|RU|
NAL|M|Nalchik Airport|Nalchik|RU|УРМН;Нальчик
OGZ|M|Vladikavkaz Beslan International Airport|Beslan|RU|УРМО;Beslan Airport;Аэропорт Беслан;Аэропорт Владикавказ
IGT|M|Magas Airport|Sunzha|RU|Sleptsovskaya Airport;Ingushetiya Airport;Ingushetia Airport;Аэропорт Магас;Аэропорт Слепцовская;Аэропорт Ингушетия;Nazr
STW|M|Stavropol Shpakovskoye Airport|Stavropol|RU|
AER|L|Sochi International Airport|Sochi|RU|Adler Airport;Black Sea;Международный Аэропорт Сочи
ASF|L|Astrakhan Narimanovo Boris M. Kustodiev International Airport|Astrakhan|RU|Astrahan Airport;Narimanovo Airport;Аэропорт Астрахань;Аэропорт Нариманово
ESL|M|Elista Airport|Elista|RU|
VOG|L|Volgograd International Airport|Volgograd|RU|Gumrak Airport;Аэропорт Волгоград;Аэропорт Гумрак
CEK|L|Kurchatov Chelyabinsk International Airport|Chelyabinsk|RU|УСЦЦ;Челябинск;Balandino;Balandino Airport
MQF|L|Magnitogorsk International Airport|Magnitogorsk|RU|
SBT|M|Sabetta International Airport|Sabetta|RU|Oil & Gas;Yamal LNG project;Sabetta terminal port;NOVATEK
BVJ|M|Bovanenkovo Airport|Bovanenkovo|RU|HELIOPS;GAZPROM
SLY|M|Salekhard Airport|Salekhard|RU|
HMA|M|Khanty Mansiysk Airport|Khanty-Mansiysk|RU|
NYA|M|Nyagan Airport|Nyagan|RU|УСХН;Аэропорт Нягань
EYK|M|Beloyarskiy Airport||RU|Beloyarsky Airport;Аэропорт Белоярский;УСХЯ
OVS|M|Sovetskiy Airport|Sovetskiy|RU|Sovyetskiy Airport;Sovyetsky Airport;Sovetsky Airport;Аэропорт Советский
URJ|M|Uray Airport|Uray|RU|Urai
IJK|M|Izhevsk Airport|Izhevsk|RU|Аэропорт Ижевск
KVX|M|Pobedilovo Airport|Kirov|RU|Аэропорт Победилово
NYM|M|Nadym Airport|Nadym|RU|Аэропорт Надым
NUX|M|Novy Urengoy Airport|Novy Urengoy|RU|
NJC|L|Nizhnevartovsk Airport|Nizhnevartovsk|RU|
PEE|L|Perm International Airport|Perm|RU|Bolshoye Savino
KGP|M|Kogalym International Airport|Kogalym|RU|
NOJ|M|Noyabrsk Airport|Noyabrsk|RU|
SGC|L|Surgut International Airport|Surgut|RU|
SVX|L|Koltsovo Airport|Yekaterinburg|RU|
RMZ|M|Tobolsk Remezov Airport|Tobolsk|RU|Tobolsk New;Ремезов;УСТЙ
TJM|L|Roshchino International Airport|Tyumen|RU|УСТР;Тюмень;Рощино;D. I. Mendeleev;Д. И. Менделеева
KRO|M|Kurgan Airport|Kurgan|RU|
ASB|L|Ashgabat International Airport|Ashgabat|TM|Saparmurat Turkmenbashy International Airport
KRW|M|Turkmenbaşy International Airport|Turkmenbaşy|TM|Turkmenbashi;Krasnovodsk;Красноводск
MYP|M|Mary International Airport|Mary|TM|
TAZ|L|Dashoguz International Airport|Daşoguz|TM|Tashauz Airport;Dashkhovuz;Dashhowuz;Daşoguz;Dasoguz;Дашогуз
CRZ|L|Türkmenabat International Airport|Türkmenabat|TM|Turkmenabad Airport;Chardzhou Airport;Аэропорт Туркменабат;Аэропорт Туркменабад;Аэропорт Чарджоу;چهارجوی
DYU|L|Dushanbe International Airport|Dushanbe|TJ|
TJU|L|Kulob International Airport|Kulob|TJ|Kuylab
LBD|L|Khujand International Airport|Khujand|TJ|Khodjend;Khodzhent;Leninabad;Khudzhand
KQT|L|Bokhtar International Airport|Bokhtar|TJ|Kurgan-Tube;Qurghonteppa
NMA|L|Namangan International Airport|Namangan|UZ|
AZN|M|Andijan International Airport|Andijan|UZ|Andijan Airport;Andizhan Airport;Andijon Airport
FEG|M|Fergana International Airport|Fergana|UZ|
NCU|L|Nukus International Airport|Nukus|UZ|Nokis
UGC|L|Urgench International Airport|Urgench|UZ|
NVI|M|Navoi International Airport|Navoi|UZ|
BHK|L|Bukhara International Airport|Bukhara|UZ|Buhara;Buxoro
SKD|L|Samarkand International Airport|Samarkand|UZ|
TMJ|M|Termez Airport|Termez|UZ|
TVT|M|Tashkent-Khumo International Airport|Tashkent|UZ|Tashkent Vostochny Airport;Tashkent East;Humo
TAS|L|Tashkent International Airport|Tashkent|UZ|
OMN|M|Zomin Airport|Zomin|UZ|Zaamin
KMW|M|Kostroma Sokerkino Airport|Kostroma|RU|Аэропорт Кострома Сокеркино
IWA|M|Ivanovo South Airport|Ivanovo|RU|Ivanovo Yuzhniy Airport;Ivanovo Yuzhny Airport;Аэропорт Иваново Южный
ZIA|L|Zhukovsky International Airport|Moscow|RU|Аэропорт Раменское;Zhukovsky Air Base;Gromov Flight Research Institute;Лётно-исследовательский институт имени М. М. Гром
DME|L|Domodedovo International Airport|Moscow|RU|Аэропорт Домоде́дово
IAR|L|Golden Ring Yaroslavl International Airport|Tunoshna|RU|
SVO|L|Sheremetyevo International Airport|Moscow|RU|УУЕЕ;Москва;Международный аэропорт Шереметьево;Alexander S. Pushkin
VOZ|M|Voronezh International Airport|Voronezh|RU|УУОО;Chertovitskoye Airport;Chertovitskoe Airport;Аэропорт Воронеж;Аэропорт Чертовицкое
VKO|L|Vnukovo International Airport|Moscow|RU|Международный аэропорт Внуково
UCT|M|Ukhta Airport|Ukhta|RU|
PEX|M|Pechora Airport|Pechora|RU|
USK|M|Usinsk Airport|Usinsk|RU|
VKT|M|Vorkuta Airport|Vorkuta|RU|
SCW|M|Syktyvkar Airport|Syktyvkar|RU|
GOJ|L|Nizhny Novgorod / Strigino International Airport|Nizhny Novgorod|RU|УВГГ;ЬВГГ;Нижний Новгород / Стригино
UUA|M|Bugulma Airport|Bugulma|RU|УВКБ;Аэропорт Бугульма
KZN|L|Kazan International Airport|Kazan|RU|УВКД;Казань
NBC|M|Begishevo Airport|Nizhnekamsk|RU|УВКЕ;Бегишево;Нижнекамск
CSY|M|Cheboksary Airport|Cheboksary|RU|УВКС;ЬВКС;Чебоксары
ULV|M|Ulyanovsk Baratayevka Airport|Ulyanovsk|RU|
ULY|M|Ulyanovsk Vostochny Airport|Cherdakly|RU|Ulyanovsk Vostochny Airport
REN|M|Orenburg Central Airport|Orenburg|RU|Orenburg Tsentralny Airport;Аэропорт Центральный
OSW|M|Orsk Airport|Orsk|RU|
PEZ|M|Penza Airport|Penza|RU|УВПП;Пенза;Penza South
SKX|L|Saransk International Airport|Saransk|RU|Аэропорт Саранск
BWO|M|Balakovo Airport|Balakovo|RU|Malaya Bykovka Airport;Аэропорт Балаково;Аэропорт Малая Быковка
GSV|L|Gagarin International Airport|Saratov|RU|УВСГ;Гагарин;Саратов
UFA|L|Ufa International Airport|Ufa|RU|УВУУ;Международный аэропорт Уфа
KUF|L|Kurumoch International Airport|Samara|RU|УВВВ;Самара / Курумоч
REW|M|Rewa Airport, Chorhata, REWA|Rewa|IN|
GDB|M|Gondia Airport|Gondia|IN|Birsi
AMD|L|Sardar Vallabh Patel International Airport|Ahmedabad|IN|Gandhinagar Air Force Station
IXU|M|Aurangabad Airport|Aurangabad|IN|Chikkalthana Airport;Chhatrapati Sambhajinagar
BOM|L|Chhatrapati Shivaji Maharaj International Airport|Mumbai|IN|Bombay;Sahar International Airport
BHJ|M|Bhuj Airport|Bhuj|IN|Bhuj Rudra Mata Air Force Station;Shyamji Krishna Verma;Bhuj Airport
IXG|M|Belagavi Airport|Belgaum|IN|
BDQ|L|Vadodara International Airport|Vadodara|IN|Civil Airport Harni
BHO|L|Raja Bhoj International Airport|Bhopal|IN|
BHU|M|Bhavnagar Airport|Bhavnagar|IN|
HBX|M|Hubballi Airport|Hubballi|IN|Hubli
HSR|L|Rajkot International Airport|Rajkot|IN|Hirasar Airport
IDR|L|Devi Ahilya Bai Holkar International Airport|Indore|IN|
JLR|M|Jabalpur Airport|Jabalpur|IN|
JGA|M|Jamnagar Airport|Jamnagar|IN|Jamnagar Air Force Station
IXY|M|Kandla Airport|Kandla|IN|
HJR|M|Khajuraho Airport|Khajuraho|IN|
KLH|M|Kolhapur Airport|Kolhapur|IN|
IXK|M|Keshod Airport|Keshod|IN|
LTU|M|Murod Kond Airport|Latur|IN|
NDC|M|Nanded Airport|Nanded|IN|
NAG|L|Dr. Babasaheb Ambedkar International Airport|Nagpur|IN|Sonegaon Airport;Sonegaon Air Force Station
ISK|L|Nashik International Airport|Nashik|IN|
PNQ|L|Pune International Airport|Pune|IN|Lohegaon Airport;Lohegaon Air Force Station
PBD|M|Porbandar Airport|Porbandar|IN|
RPR|M|Swami Vivekananda Airport|Raipur|IN|Mana Airport;Raipur Airport
SAG|L|Shirdi International Airport|Kakadi|IN|Ahmednagar;Saibaba
STV|L|Surat International Airport|Surat|IN|
UDR|M|Maharana Pratap Airport|Udaipur|IN|Dabok Airport
CMB|L|Bandaranaike International Colombo Airport|Colombo|LK|RAF Negombo;Katunayake International Airport
BTC|M|Batticaloa International Airport|Batticaloa|LK|
RML|L|Colombo Ratmalana International Airport|Colombo|LK|
JAF|L|Jaffna International Airport|Jaffna|LK|SLAF Palaly;Kankesanturai
KCT|M|Koggala Airport|Galle|LK|SLAF Koggala
TRR|M|China Bay Airport|Trincomalee|LK|SLAF China Bay;RAF China Bay;Trincomalee Airport
HRI|M|Mattala Rajapaksa International Airport|Mattala|LK|Hambantota International Airport
BBM|M|Battambang Airport|Battambang|KH|
SAI|L|Siem Reap-Angkor International Airport|Siem Reap|KH|
KOS|L|Sihanouk International Airport|Preah Sihanouk|KH|Kompong Som;Sihanoukville International Airport;Kang Keng Airport
IXA|M|Agartala - Maharaja Bir Bikram Airport|Agartala|IN|Singerbhil Airport;Agartala Air Force Station
IXB|L|Bagdogra Airport|Siliguri|IN|Bagdogra Air Force Station
SHL|M|Shillong Airport|Shillong|IN|Barapani Airport;Barapani Air Force Station;Umroi Airport
VNS|L|Lal Bahadur Shastri International Airport|Varanasi|IN|Babatpur Airport;Varanasi Airport
BBI|L|Biju Patnaik International Airport|Bhubaneswar|IN|
PAB|M|Bilaspur Airport|Bilaspur|IN|
CCU|L|Netaji Subhash Chandra Bose International Airport|Kolkata|IN|Calcutta;Kolkatta;Dum Dum Air Force Station
RDP|M|Kazi Nazrul Islam Airport|Durgapur|IN|Andal Airport;Durgapur Airport
DBR|M|Darbhanga Airport|Darbhanga|IN|
GOP|M|Gorakhpur Airport|Gorakhpur|IN|Gorakhpur Air Force Station
GAU|L|Lokpriya Gopinath Bordoloi International Airport|Guwahati|IN|Borjhar Airport;Mountain Shadow Air Force Station
GAY|M|Gaya Airport|Gaya|IN|
IMF|L|Bir Tikendrajit International Airport|Imphal|IN|Imphal
JRH|M|Jorhat Airport|Jorhat|IN|Rowriah Airport;Jorhat Air Force Station
IXS|M|Silchar Airport|Silchar|IN|Kumbhigram Air Force Station
AJL|M|Lengpui Airport|Aizawl (Lengpui)|IN|
IXI|M|Lilabari North Lakhimpur Airport|Lilabari|IN|
DIB|M|Dibrugarh Airport|Dibrugarh|IN|Mohanbari Air Force Station
DMU|M|Dimapur Airport|Dimapur|IN|
PAT|M|Jay Prakash Narayan Airport|Patna|IN|Lok Nayah Jayprakash
IXR|M|Birsa Munda Airport|Ranchi|IN|
TEZ|M|Tezpur Airport||IN|Salonibari Airport;Tezpur Air Force Station
UKE|M|Utkela Airport|Bhawanipatna|IN|
BZL|M|Barisal Airport|Barisal|BD|
CXB|M|Cox's Bazar Airport|Cox's Bazar|BD|
CGP|L|Shah Amanat International Airport|Chattogram (Chittagong)|BD|M.A. Hannan International Airport
DAC|L|Hazrat Shahjalal International Airport|Dhaka|BD|Zia International Airport;Dacca International Airport;Hazrat Shahjalal International Airport
JSR|M|Jessore Airport|Jashore (Jessore)|BD|
RJH|M|Shah Makhdum Airport|Rajshahi|BD|
SPD|M|Saidpur Airport|Saidpur|BD|
ZYL|L|Osmany International Airport|Sylhet|BD|
HKG|L|Hong Kong International Airport|Hong Kong|HK|Chek Lap Kok Airport;赤鱲角機場;香港国際空港;香港
AGR|M|Agra Airport / Agra Air Force Station|Agra|IN|Kheria Airport;Pandit Deen Dayal Upadhyay Airport;RAF Agra
IXD|M|Prayagraj Airport|Allahabad|IN|Allahabad Bamrauli Airport;Bamrauli Air Force Station
ATQ|L|Sri Guru Ram Das Ji International Airport|Amritsar|IN|Amritsar Air Force Station
KUU|M|Kullu Manali Airport|Bhuntar|IN|
BEK|M|Bareilly Air Force Station|Bareilly|IN|Trishul Air Base
IXC|L|Shaheed Bhagat Singh International Airport|Chandigarh|IN|Chandigarh Air Force Station
KNU|M|Kanpur Airport|Kanpur|IN|VECX (IAF Stn);Ganesh Shankar Vidyarthi Airport;Chakeri Air Force Station
DED|M|Dehradun Jolly Grant Airport|Dehradun (Jauligrant)|IN|Jauligrant;Jolly Grant
DEL|L|Indira Gandhi International Airport|New Delhi|IN|Palam Air Force Station
DHM|M|Kangra Airport|Kangra|IN|Dharamshala;Gaggal
GWL|M|Gwalior Airport|Gwalior|IN|Maharajpur Air Force Station
HSS|L|Maharaja Agrasen International Airport|Hisar|IN|Hisar
HWR|L|Halwara International Airport|Halwara|IN|Ludhiana International Airport;Halwara Air Force Station
JDH|M|Jodhpur Airport|Jodhpur|IN|Jodhpur Air Force Station
JAI|L|Jaipur International Airport|Jaipur|IN|
JSA|M|Jaisalmer Airport||IN|Jaisalmer Air Force Station
IXJ|M|Jammu Airport|Jammu|IN|Satwari Airport
KQH|M|Kishangarh Airport Ajmer|Ajmer (Kishangarh)|IN|
IXL|M|Leh Kushok Bakula Rimpochee Airport|Leh|IN|Leh Air Force Station
LKO|L|Chaudhary Charan Singh International Airport|Lucknow|IN|Amausi International Airport
MZS|M|Moradabad Airport|Moradabad|IN|
IXP|M|Pathankot Airport|Pathankot|IN|
PGH|M|Pantnagar Airport|Pantnagar|IN|Panthnagar
SXR|L|Srinagar International Airport|Srinagar|IN|Srinagar Air Force Station
LPQ|L|Luang Phabang International Airport|Luang Phabang|LA|
PKZ|L|Pakse International Airport|Pakse|LA|
VTE|L|Wattay International Airport|Vientiane|LA|
MFM|L|Macau International Airport|Nossa Senhora do Carmo|MO|澳門國際機場
BWA|L|Gautam Buddha International Airport|Siddharthanagar (Bhairahawa)|NP|Bhairahawa Airport
JKR|M|Janakpur Airport|Janakpur|NP|
KTM|L|Tribhuvan International Airport|Kathmandu|NP|gaucharan;Bagmati
LUA|M|Tenzing-Hillary Airport|Lukla|NP|Lukla;Mount Everest;Tenzing Norgay;Sir Edmund Hillary
KEP|M|Nepalgunj Airport|Nepalgunj|NP|
PKR|M|Pokhara Domestic Airport|Pokhara|NP|
TPJ|M|Taplejung Airport|Taplejung|NP|Suketar Airport
BIR|M|Biratnagar Airport|Biratnagar|NP|
AGX|M|Agatti Airport|Agatti|IN|
BLR|L|Kempegowda International Airport Bengaluru|Bengaluru|IN|Bangalore
VGA|L|Vijayawada International Airport|Vijayawada|IN|
CJB|L|Coimbatore International Airport|Coimbatore|IN|
COK|L|Cochin International Airport|Kochi|IN|Cochin
CCJ|L|Calicut International Airport|Calicut|IN|
CDP|M|Kadapa Airport|Kadapa|IN|Cuddapah
GOX|L|Manohar International Airport|Mopa|IN|Mopa International
GOI|L|Goa Dabolim International Airport|Vasco da Gama|IN|Goa Airport;Dabolim Navy Airbase;दाबोळी विमानतळ
HYD|L|Rajiv Gandhi International Airport|Hyderabad|IN|Shamshabad;Hyderabad
CNN|L|Kannur International Airport|Kannur|IN|
KJB|M|Kurnool Airport|Orvakal|IN|Orvakal
IXM|M|Madurai Airport|Madurai|IN|Madurai Air Force Station
IXE|L|Mangaluru International Airport|Mangaluru|IN|Bajpe Airport
MAA|L|Chennai International Airport|Chennai|IN|Madras
MYQ|M|Mysore Airport|Mysore|IN|Mysuru;Mandakalli airport
IXZ|L|Veer Savarkar International Airport / INS Utkrosh|Port Blair|IN|Port Blair Airport;Port Blair Air Force Station
PNY|M|Pondicherry Airport|Puducherry (Pondicherry)|IN|
RJA|M|Rajahmundry Airport|Madhurapudi|IN|
TIR|L|Tirupati International Airport|Tirupati|IN|
TRZ|L|Tiruchirappalli International Airport|Tiruchirappalli|IN|Trichy;Trichinopoly;RAF Kajamalai
TRV|L|Thiruvananthapuram International Airport|Thiruvananthapuram|IN|Thiruvananthapuram International Airport;Trivandrum Air Force Station
VTZ|L|Alluri Sitarama Raju International Airport (Vizag)|Visakhapatnam|IN|Vizag;Visakhapatnam
PBH|L|Paro International Airport|Paro|BT|སྤ་རོ་གནམ་ཐང༌།;paro gnam thang
NMF|M|Maafaru International Airport|Noonu Atoll|MV|
GAN|L|Gan International Airport|Gan|MV|Addu City;Gan Airport
HAQ|L|Hanimaadhoo International Airport|Haa Dhaalu Atoll|MV|
KDO|M|Kadhdhoo Airport|Kadhdhoo|MV|
MLE|L|Velana International Airport|Malé|MV|Malé International Airport
KDM|M|Kaadedhdhoo Airport|Huvadhu Atoll|MV|
VAM|M|Villa International Airport Maamigili|Maamigili|MV|
DMK|L|Don Mueang International Airport|Bangkok|TH|Old Bangkok International Airport;Don Muang Royal Thai Air Force Base;ドンムアン空港
TDX|M|Trat Airport|Laem Ngop|TH|
BKK|L|Suvarnabhumi Airport|Bangkok|TH|スワンナプーム国際空港;スワンナプーム
UTP|L|U-Tapao–Rayong–Pattaya International Airport|Rayong|TH|Utapao;U-Taphao;U-Tapao Royal Thai Navy Airfield;ท่าอากาศยานอู่ตะเภา ระยอง–พัทยา
CNX|L|Chiang Mai International Airport|Chiang Mai|TH|
HGN|M|Mae Hong Son Airport|Mae Hong Son|TH|
LPT|M|Lampang Airport||TH|
NNT|M|Nan Airport||TH|
CEI|L|Mae Fah Luang - Chiang Rai International Airport|Chiang Rai|TH|
PHY|M|Phetchabun Airport||TH|
HHQ|M|Hua Hin Airport|Hua Hin|TH|
MAQ|M|Mae Sot Airport||TH|
THS|M|Sukhothai Airport||TH|
PHS|M|Phitsanulok Airport|Phitsanulok|TH|
URT|M|Surat Thani Airport|Surat Thani|TH|
NAW|M|Narathiwat Airport||TH|
CJM|M|Chumphon Airport|Chumphon|TH|
NST|M|Nakhon Si Thammarat Airport|Nakhon Si Thammarat|TH|ท่าอากาศยานนครศรีธรรมราช
KBV|L|Krabi International Airport|Krabi|TH|
USM|L|Samui International Airport|Na Thon (Ko Samui Island)|TH|
HKT|L|Phuket International Airport|Phuket|TH|
UNN|M|Ranong Airport|Ranong|TH|
HDY|L|Hat Yai International Airport|Hat Yai|TH|
TST|M|Trang Airport|Trang|TH|
UTH|L|Udon Thani International Airport|Udon Thani|TH|
SNO|M|Sakon Nakhon Airport||TH|
PXR|M|Surin Airport|Surin|TH|Surin Bhakdi Airport
KKC|M|Khon Kaen Airport|Khon Kaen|TH|
LOE|M|Loei Airport||TH|
BFV|M|Buri Ram Airport|Buriram|TH|
UBP|M|Ubon Ratchathani Airport|Ubon Ratchathani|TH|
ROI|M|Roi Et Airport|Roi Et|TH|
KOP|M|Nakhon Phanom Airport|Nakhon Phanom|TH|
BMV|M|Buon Ma Thuot Airport|Buon Ma Thuot|VN|
HPH|L|Cat Bi International Airport|Haiphong (Hai An)|VN|Catbi Airport
CAH|M|Cà Mau Airport|Ca Mau City|VN|Moranc Airfield;Quan Long Airport
CXR|L|Cam Ranh International Airport / Cam Ranh Air Base|Nha Trang/nha Trang aiurportCam Ranh|VN|
VCS|M|Con Dao Airport|Con Dao|VN|Conson Airport
VCA|L|Can Tho International Airport|Can Tho|VN|Binh Thuy Air Base;Trà Nóc Airport
DIN|M|Dien Bien Phu Airport|Dien Bien Phu|VN|
VDH|M|Dong Hoi Airport|Dong Hoi|VN|
DLI|M|Lien Khuong Airport|Da Lat|VN|Lienkhang
DAD|L|Da Nang International Airport|Da Nang|VN|Danang;Cảng Hàng không Quốc tế Đà Nẵng
HAN|L|Noi Bai International Airport|Hanoi (Soc Son)|VN|Noibai Airport;Sân bay Quốc tế Nội Bài
HUI|L|Phu Bai International Airport|Huế|VN|Phubai
UIH|M|Phu Cat Airport|Quy Nohn|VN|Phucat
PXU|M|Pleiku Airport|Pleiku|VN|
PQC|L|Phú Quốc International Airport|Phu Quoc Island|VN|
VKG|M|Rach Gia Airport|Rach Gia|VN|
TBB|M|Dong Tac Airport|Tuy Hoa|VN|
SGN|L|Tan Son Nhat International Airport|Ho Chi Minh City|VN|Tansonnhat;Sài Gòn;Saigon;Sân bay Quốc tế Tân Sơn Nhất;Tan Son Nhut Air Base;Tan Son Nhut Airfield
VDO|M|Van Don International Airport|Van Don|VN|Cẩm Phả;Sân bay Quốc tế Vân Đồn
VII|M|Vinh Airport|Vinh|VN|
TVY|M|Dawei Airport|Dawei|MM|Tavoy;Tavoy Airport
HEH|M|Heho Airport|Heho|MM|
KET|M|Kengtung Airport|Kengtung|MM|
KYP|M|Kyaukpyu Airport|Kyaukpyu|MM|
KAW|M|Kawthoung Airport|Kawthoung|MM|
LIW|M|Loikaw Airport|Loikaw|MM|
LSH|M|Lashio Airport|Lashio|MM|
MDL|L|Mandalay International Airport|Mandalay|MM|
MGZ|M|Myeik Airport|Mkeik|MM|
MYT|M|Myitkyina Airport|Myitkyina|MM|
MOG|M|Mong Hsat Airport|Mong Hsat|MM|Monghsat Airport
NYT|L|Nay Pyi Taw International Airport|Naypyitaw|MM|Ela;Nay Pyi Taw International
PBU|M|Putao Airport|Putao|MM|
AKY|M|Sittwe Airport|Sittwe|MM|
SNW|M|Thandwe Airport|Thandwe|MM|
THL|M|Tachileik Airport|Tachileik|MM|
RGN|L|Yangon International Airport|Yangon|MM|Rangoon
UPG|L|Sultan Hasanuddin International Airport|Makassar|ID|
BIK|M|Frans Kaisiepo Airport|Biak|ID|
TIM|M|Mozes Kilangin Airport|Timika|ID|Tembagapura
BMU|M|Sultan Muhammad Salahuddin Airport|Bima|ID|Palibelo Airport;Bima;Raba Airfield
DPS|L|Denpasar I Gusti Ngurah Rai International Airport|Kuta, Badung|ID|Bali;Denpasar International Airport;Denpasar
LOP|L|Lombok International Airport|Mataram (Pujut, Lombok Tengah)|ID|Zainuddin Abdul Madjid;Praya
TTE|M|Sultan Babullah Airport|Ternate|ID|Sango;Tafure
TRT|M|Toraja Airport|Toraja|ID|
PLW|M|Mutiara - SIS Al-Jufrie Airport|Palu|ID|
PKY|M|Tjilik Riwut Airport|Palangkaraya|ID|
YIA|L|Yogyakarta International Airport|Yogyakarta|ID|Kulon Progo
CXP|M|Tunggul Wulung Airport|Cilacap|ID|
DJJ|L|Dortheys Hiyo Eluay International Airport|Sentani|ID|Bandar Udara Internasional Dortheys Hiyo Eluay;Sentani International Airport;Hollandia;Jayapura
OKL|M|Oksibil Airport|Oksibil|ID|Gunung Bintang
MKQ|M|Mopah International Airport|Merauke|ID|
TMH|M|Tanah Merah Airport|Tanah Merah|ID|
BPN|L|Sultan Aji Muhammad Sulaiman Sepinggan International Airport|Balikpapan|ID|Balikpapan Airport;Sepinggan Airport;Sepinggang Airfield
TRK|M|Juwata International Airport / Suharnoko Harbani AFB|Tarakan|ID|JUWATA;TARAKAN
AAP|M|Aji Pangeran Tumenggung Pranoto International Airport|Samarinda|ID|Sungai Siring Airport
NAH|M|Naha Airport|Tabukan Utara, Sangihe Islands|ID|Tahuna
MDC|L|Sam Ratulangi International Airport|Manado|ID|
TJG|M|Warukin Airport|Tanta-Tabalong|ID|
BDJ|L|Syamsudin Noor International Airport|Banjarbaru|ID|Banjarmasin;Banjarbaru
LUV|M|Karel Sadsuitubun Airport|Langgur|ID|Tual Baru
NAM|M|Namniwel Airport|Namniwel|ID|
AMQ|L|Pattimura International Airport|Ambon|ID|
BEJ|M|Kalimarau Airport|Tanjung Redeb - Borneo Island|ID|Berau Airport
MLG|M|Abdul Rachman Saleh Airport|Malang|ID|Malang;Singosari
JOG|M|Adisutjipto International Airport|Yogyakarta|ID|Adisucipto
SOC|L|Adisoemarmo International Airport|Surakarta|ID|Adi Soemarmo;Adi Sumarmo
SUB|L|Juanda International Airport|Surabaya|ID|Sedati;Sidoarjo
SRG|L|Jenderal Ahmad Yani Airport|Semarang|ID|
FKQ|M|Fakfak Airport|Fakfak|ID|Iboru;Torea;Fak Fak
KNG|M|Utarom Airport|Kaimana|ID|
MKW|M|Rendani Airport|Manokwari|ID|
SOQ|M|Domine Eduard Osok Airport|Sorong|ID|
KOE|M|El Tari Airport|Kupang|ID|Kupang Airport;Penfui Airport
WMX|M|Wamena Airport|Wamena|ID|
WNI|M|Matahora Airport|Wangi-wangi Island|ID|
KXB|M|Sangia Nibandera Airport|Kolaka|ID|Kolaka;Pomala
BTU|M|Bintulu Airport|Bintulu|MY|
KCH|L|Kuching International Airport|Kuching|MY|
LMN|M|Limbang Airport|Limbang|MY|
MKM|M|Mukah Airport|Mukah|MY|
MUR|M|Marudi Airport|Marudi|MY|
MYY|M|Miri Airport|Miri|MY|
SBW|M|Sibu Airport|Sibu|MY|
BBN|M|Bario Airport|Bario|MY|
LDU|M|Lahad Datu Airport|Lahad Datu|MY|
BKI|L|Kota Kinabalu International Airport|Kota Kinabalu|MY|Lapangan Terbang Antarabangsa Kota Kinabalu;Jesselton Airfield
LBU|M|Labuan Airport|Labuan|MY|
SDK|M|Sandakan Airport|Sandakan|MY|
TWU|M|Tawau Airport|Tawau|MY|
MZV|M|Mulu Airport|Mulu|MY|
BWN|L|Brunei International Airport|Bandar Seri Begawan|BN|
PKU|M|Sultan Syarif Kasim II International Airport / Roesmin Nurjadin AFB|Pekanbaru|ID|Simpang Tiga
DUM|M|Pinang Kampai Airport|Dumai|ID|
KJT|M|Kertajati International Airport|Kertajati|ID|
BDO|M|Husein Sastranegara International Airport|Bandung|ID|
BTH|L|Hang Nadim International Airport|Batam|ID|
TNJ|M|Raja Haji Fisabilillah International Airport|Tanjung Pinang-Bintan Island|ID|
HLP|L|Halim Perdanakusuma International Airport|Jakarta|ID|
CGK|L|Soekarno-Hatta International Airport|Jakarta|ID|Cengkareng;Java
TKG|M|Radin Inten II International Airport|Bandar Lampung|ID|
GNS|M|Binaka Airport|Gunungsitoli|ID|
KNO|L|Kualanamu International Airport|Beringin|ID|Medan
FLZ|M|Dr. Ferdinand Lumban Tobing Airport|Sibolga (Pinangsori)|ID|Pinangsori Airport
LSR|M|Alas Leuser Airport|Kutacane|ID|
NPO|M|Nanga Pinoh Airport|Nanga Pinoh-Borneo Island|ID|Nangapinoh
KTG|M|Rahadi Osman Airport|Ketapang|ID|Rahadi Usman
NTX|M|Ranai Airport|Ranai-Natuna Besar Island|ID|Natuna;Natuna-Ranai;Raden Sadjad
PNK|L|Supadio International Airport|Pontianak|ID|
PSU|M|Pangsuma Airport|Putussibau-Borneo Island|ID|
SQG|M|Tebelian Airport|Sintang|ID|
PGK|M|Depati Amir Airport|Pangkal Pinang|ID|
BKS|M|Fatmawati Soekarno Airport|Bengkulu|ID|Padang Kemiling Airport
PLM|M|Sultan Mahmud Badaruddin II Airport|Palembang|ID|
PDO|M|Pendopo Airport|Talang Gudang-Sumatra Island|ID|
PDG|L|Minangkabau International Airport|Padang (Katapiang)|ID|
MEQ|M|Cut Nyak Dhien Airport|Kuala Pesisir|ID|
TXE|M|Rembele Airport|Takengon|ID|
BTJ|L|Sultan Iskandar Muda International Airport|Banda Aceh|ID|
TOD|M|Tioman Airport|Tioman Island|MY|Kampung Tekek;Sultan Ahmad Shah
AOR|M|Sultan Abdul Halim Airport|Alor Satar|MY|
KBR|M|Sultan Ismail Petra Airport|Kota Baharu|MY|
KUA|M|Kuantan Airport|Kuantan|MY|
IPH|L|Sultan Azlan Shah Airport|Ipoh|MY|
JHB|L|Senai International Airport|Johor Bahru|MY|Sultan Ismail International Airport
KUL|L|Kuala Lumpur International Airport|Sepang|MY|
LGK|L|Langkawi International Airport|Langkawi|MY|
MKZ|M|Malacca International Airport|Malacca|MY|Batu Berendam
TGG|M|Sultan Mahmud Airport|Kuala Terengganu|MY|
PEN|L|Penang International Airport|Penang|MY|
SZB|L|Sultan Abdul Aziz Shah International Airport|Subang|MY|Subang SkyPark;Subang Airport;Subang International Airport
UAI|M|Commander in Chief of FALINTIL, Kay Rala Xanana Gusmão, International Airport|Suai|TL|Covalima Airport;Suai Airport;Xanana Gusmao International Airport
DIL|L|Presidente Nicolau Lobato International Airport|Dili|TL|Komoro;Comoro Airport
BCH|M|Baucau Airport|Baucau|TL|English Madeira airport;Cakung Airport
OEC|L|Oecusse Route of the Sandalwood International Airport|Oecussi-Ambeno|TL|Oe-Kusi Ambenu;Ocussi;Oekussi;Oekusi;Okusi;Oé-Cusse
XSP|M|Seletar Airport|Seletar|SG|
SIN|L|Singapore Changi Airport|Singapore|SG|RAF Changi;チャンギ国際空港;シンガポール・チャンギ
ALH|M|Albany Airport|Albany|AU|Harry Riggs Albany Regional
ARM|M|Armidale Airport|Armidale|AU|
AYQ|M|Ayers Rock Connellan Airport|Yulara|AU|Ayers Rock;Uluru
BCI|M|Barcaldine Airport|Barcaldine|AU|
ASP|M|Alice Springs Airport|Alice Springs|AU|
BNE|L|Brisbane International Airport|Brisbane|AU|
OOL|L|Gold Coast Airport|Gold Coast|AU|
BKQ|M|Blackall Airport|Blackall|AU|
CNS|L|Cairns International Airport|Cairns|AU|
CTL|M|Charleville Airport|Charleville|AU|
BVI|M|Birdsville Airport||AU|
BHQ|M|Broken Hill Airport|Broken Hill|AU|
HTI|M|Hamilton Island Airport|Hamilton Island|AU|
BEU|M|Bedourie Airport|Bedourie|AU|
BRK|M|Bourke Airport||AU|
ISA|M|Mount Isa Airport|Mount Isa|AU|
MKY|M|Mackay Airport|Mackay|AU|
BNK|M|Ballina Byron Gateway Airport|Ballina|AU|
OKY|M|Oakey Army Aviation Centre||AU|Swartz Barracks
BQL|M|Boulia Airport||AU|
PPP|M|Proserpine Whitsunday Coast Airport|Proserpine|AU|
ROK|M|Rockhampton Airport|Rockhampton|AU|
BME|L|Broome International Airport|Broome|AU|
MCY|L|Sunshine Coast Airport|Maroochydore|AU|
BHS|M|Bathurst Airport|Bathurst|AU|
TSV|M|Townsville Airport / RAAF Base Townsville|Townsville|AU|RAAF Base Garbutt;RAAF Base Townsville
BDB|M|Bundaberg Airport|Bundaberg|AU|
WEI|M|Weipa Airport|Weipa|AU|
WTB|L|Toowoomba Wellcamp Airport|Toowoomba|AU|Brisbane West Wellcamp
CVQ|M|Carnarvon Airport|Carnarvon|AU|
CAZ|M|Cobar Airport||AU|
CPD|M|Coober Pedy Airport|Coober Pedy|AU|
CNJ|M|Cloncurry Airport|Cloncurry|AU|
CED|M|Ceduna Airport||AU|
CFS|M|Coffs Harbour Airport|Coffs Harbour|AU|RAAF Base Coffs Harbour
CTN|M|Cooktown Airport||AU|
CMA|M|Cunnamulla Airport||AU|
CNB|M|Coonamble Airport||AU|
CUQ|M|Coen Airport|Coen|AU|
OOM|M|Cooma Snowy Mountains Airport|Cooma|AU|
DPO|M|Devonport Airport|Devonport|AU|
ELC|M|Elcho Island Airport|Elcho Island|AU|
EMD|M|Emerald Airport|Emerald|AU|
EPR|M|Esperance Airport|Esperance|AU|
FIZ|M|Fitzroy Crossing Airport||AU|
GET|M|Geraldton Airport|Moonyoonooka|AU|
GLT|M|Gladstone Airport|Gladstone|AU|
GTE|M|Groote Eylandt Airport|Groote Eylandt|AU|
GFF|M|Griffith Airport|Griffith|AU|
HVB|M|Hervey Bay Airport|Hervey Bay|AU|
HID|M|Horn Island Airport|Horn|AU|
MHU|M|Mount Hotham Airport|Mount Hotham|AU|
KNS|M|King Island Airport||AU|
KWM|M|Kowanyama Airport|Kowanyama|AU|
KGC|M|Kingscote Airport||AU|
LNO|M|Leonora Airport|Leonora|AU|
IRG|M|Lockhart River Airport|Lockhart River|AU|
LSY|M|Lismore Airport|Lismore|AU|
LHG|M|Lightning Ridge Airport||AU|
LRE|M|Longreach Airport|Longreach|AU|
LER|M|Leinster Airport||AU|
AVV|L|Melbourne Avalon International Airport|Geelong/Melbourne|AU|Lara;Geelong
ABX|M|Albury Airport|East Albury|AU|
MKR|M|Meekatharra Airport||AU|
MEB|M|Melbourne Essendon Airport|Essendon Fields|AU|
MIM|M|Merimbula Airport|Merimbula|AU|
MNG|M|Maningrida Airport|Maningrida|AU|
HBA|L|Hobart International Airport|Hobart (Cambridge)|AU|
MQL|M|Mildura Airport|Mildura|AU|
LST|M|Launceston Airport|Launceston (Western Junction)|AU|
MBW|M|Melbourne Moorabbin Airport|Melbourne|AU|Harry Hawker Airport
MEL|L|Melbourne Airport|Melbourne|AU|Melbourne International;Tullamarine
MMG|M|Mount Magnet Airport||AU|
MRZ|M|Moree Airport|Moree|AU|
MOV|M|Moranbah Airport|Moranbah|AU|
MYA|M|Moruya Airport|Moruya|AU|RAAF Moruya
MGB|M|Mount Gambier Airport|Mount Gambier|AU|
NRA|M|Narrandera Airport|Narrandera|AU|
NAA|M|Narrabri Airport|Narrabri|AU|
NTN|M|Normanton Airport|Normanton|AU|
ZNE|M|Newman Airport|Newman|AU|
ADL|L|Adelaide International Airport|Adelaide|AU|
PUG|M|Port Augusta Airport||AU|
PBO|M|Paraburdoo Airport|Paraburdoo|AU|
CCK|L|Cocos (Keeling) Islands Airport|West Island|CC|
DRW|L|Darwin International Airport / RAAF Darwin|Darwin|AU|
GOV|M|Gove Airport|Nhulunbuy|AU|
KTA|M|Karratha Airport|Karratha|AU|
KGI|M|Kalgoorlie Boulder Airport|Broadwood|AU|
PKE|M|Parkes Airport|Parkes|AU|
KNX|M|East Kimberley Regional (Kununurra) Airport|Kununurra|AU|
PLO|M|Port Lincoln Airport|Port Lincoln|AU|
LEA|M|Learmonth Airport|Exmouth|AU|RAAF Learmonth
PQQ|M|Port Macquarie Airport|Port Macquarie|AU|
PTJ|M|Portland Airport||AU|
PHE|L|Port Hedland International Airport|Port Hedland|AU|
PER|L|Perth International Airport|Perth|AU|
XCH|M|Christmas Island International Airport|Flying Fish Cove|CX|
ULP|M|Quilpie Airport||AU|
RMA|M|Roma Airport|Roma|AU|
CBR|M|Canberra Airport|Canberra|AU|RAAF Base Fairbairn
DBO|M|Dubbo City Regional Airport|Dubbo|AU|
MJK|M|Shark Bay Airport|Denham|AU|Monkey Mia Airport
SNB|M|Snake Bay Airport|Milikapiti|AU|Austin Strip;RAAF Melville Island
NLK|M|Norfolk Island International Airport|Burnt Pine|NF|
SYD|L|Sydney Kingsford Smith International Airport|Sydney (Mascot)|AU|Kingsford Smith;Mascot;RAAF Station Mascot;シドニー国際空港
TMW|M|Tamworth Airport|Tamworth|AU|
WGA|M|Wagga Wagga Airport|Forest Hill|AU|RAAF Base Wagga
XTG|M|Thargomindah Airport|Thargomindah|AU|
THG|M|Thangool Airport|Biloela|AU|
TCA|M|Tennant Creek Airport|Tennant Creek|AU|
WNR|M|Windorah Airport|Windorah|AU|
WYA|M|Whyalla Airport|Whyalla|AU|
WGE|M|Walgett Airport||AU|
NTL|L|Newcastle Airport|Williamtown|AU|RAAF Base Williamtown;Williamtown Airport
WUN|M|Wiluna Airport||AU|
WIN|M|Winton Airport||AU|
BWT|M|Wynyard Airport|Burnie|AU|
PEK|L|Beijing Capital International Airport|Beijing|CN|Beijing;Peking;北京;北京首都国际机场;北京首都机场;北京机场;北京首都国際空港;首都国際空港;首都机场
PKX|L|Beijing Daxing International Airport|Beijing|CN|北京大興国際空港;大興;大兴
CDE|M|Chengde Puning Airport|Chengde|CN|
CIF|M|Chifeng Yulong Airport|Chifeng|CN|
BPE|M|Qinhuangdao Beidaihe Airport|Qinhuangdao (Changli)|CN|
DSN|L|Ordos Ejin Horo International Airport|Ordos|CN|Dongsheng;鄂尔多斯
DAT|L|Datong Yungang International Airport|Datong|CN|
ERL|M|Erenhot Saiwusu International Airport|Erenhot|CN|Saiwusu Airport
YIE|M|Arxan Yi'ershi Airport|Arxan|CN|
HDG|M|Handan Airport|Handan|CN|Handan Matou Airport
HUO|M|Holingol Huolinhe Airport|Holingol|CN|
HLD|L|Hulunbuir Hailar Airport|Hailar|CN|Hailar Dongshan
LFQ|M|Linfen Yaodu Airport|Linfen (Yaodu)|CN|Qiaoli
LLV|M|Lüliang Dawu Airport|Lüliang|CN|
NZH|M|Manzhouli Xijiao Airport|Manzhouli|CN|
BAV|L|Baotou Donghe International Airport|Baotou|CN|Erliban;包头东河
SZH|M|Shuozhou Zirun Airport|Shuozhou|CN|朔州滋润机场
SJW|L|Shijiazhuang Zhengding International Airport|Shijiazhuang|CN|Daguocun
TSN|L|Tianjin Binhai International Airport|Tianjin|CN|
TGO|M|Tongliao Airport|Tongliao|CN|
UCB|M|Ulanqab Jining Airport|Ulanqab|CN|
WUA|M|Wuhai Airport|Wuhai|CN|乌海机场
XIL|M|Xilinhot Airport|Xilinhot|CN|
YCU|L|Yuncheng Yanhu International Airport|Yuncheng (Yanhu)|CN|Yuncheng Guangong Airport
TYN|L|Taiyuan Wusu International Airport|Taiyuan|CN|
RLK|M|Bayannur Tianjitai Airport|Bayannur|CN|
ZQZ|M|Zhangjiakou Ningyuan Airport|Zhangjiakou|CN|Zhangjiakou Air Base;张家口宁远机场;张家口
NZL|M|Zhalantun Genghis Khan Airport|Zhalantun|CN|Chengjisihan
BHY|M|Beihai Fucheng Airport|Beihai|CN|北海，北海福成机场
AEB|M|Baise (Bose) Bama Airport|Baise (Tianyang)|CN|Tian Yang Air Base;Bose airport;百色右江机场
CGD|M|Changde Taohuayuan Airport|Changde (Dingcheng)|CN|
HJJ|M|Huaihua Zhijiang Airport|Huaihua|CN|Chihkiang Airfield
HCZ|M|Chenzhou Beihu Airport|Chenzhou|CN|
DYG|L|Zhangjiajie Hehua International Airport|Zhangjiajie (Yongding)|CN|Dayong Airport;张家界;张家界荷花国际机场，荷花
FUO|M|Foshan Shadi Airport|Foshan (Nanhai)|CN|Guangzhou Shadi Air Base
CAN|L|Guangzhou Baiyun International Airport|Guangzhou (Huadu)|CN|
CSX|L|Changsha Huanghua International Airport|Changsha (Changsha)|CN|长沙黄花国际机场
HCJ|M|Hechi Jinchengjiang Airport|Hechi (Jinchengjiang)|CN|
HNY|M|Hengyang Nanyue Airport|Hengyang|CN|
HUZ|M|Huizhou Pingtan Airport|Huizhou (Pingtan)|CN|Huiyang Air Base;Pingtan Airport
KWL|L|Guilin Liangjiang International Airport|Guilin (Lingui)|CN|
LLF|M|Yongzhou Lingling Airport|Yongzhou|CN|
NNG|L|Nanning Wuxu International Airport|Nanning (Jiangnan)|CN|南宁吴圩机场;Nanning Wuxu Air Base
SWA|L|Jieyang Chaoshan International Airport|Jieyang (Rongcheng)|CN|
ZUH|L|Zhuhai Jinwan Airport|Zhuhai (Jinwan)|CN|珠海;珠海金湾机场;珠海三灶机场;Sanzao Airport
WGN|M|Shaoyang Wugang Airport|Shaoyang (Wugang)|CN|
SZX|L|Shenzhen Bao'an International Airport|Shenzhen|CN|Baoan;Huangtian Airport;深圳;深圳宝安国际机场
WUZ|M|Wuzhou Xijiang Airport|Tangbu|CN|
YLX|M|Yulin Fumian Airport|Yulin|CN|
YYA|M|Yueyang Sanhe Airport|Yueyang (Yueyanglou)|CN|
LZH|M|Liuzhou Bailian Airport / Bailian Air Base|Liuzhou (Liujiang)|CN|Liujiang-Liuzhou Air Base
ZHA|L|Zhanjiang Wuchuan International Airport|Zhanjiang|CN|
CGO|L|Zhengzhou Xinzheng International Airport|Zhengzhou|CN|Xinzheng Airport
EHU|L|Ezhou Huahu International Airport|Ezhou|CN|
ENH|M|Enshi Xujiaping Airport|Enshi (Enshi)|CN|
WUH|L|Wuhan Tianhe International Airport|Wuhan (Huangpi)|CN|
SHS|M|Jingzhou Shashi Airport|Jingzhou (Shashi)|CN|
LYA|L|Luoyang Beijiao Airport|Luoyang (Laocheng)|CN|
HPG|M|Shennongjia Hongping Airport|Shennongjia (Hongping)|CN|
WDS|M|Shiyan Wudangshan Airport|Shiyan (Maojian)|CN|
XFN|M|Xiangyang Liuji Airport|Xiangyang (Xiangzhou)|CN|Xiangyang;Xiangfan
XAI|M|Xinyang Minggang Airport|Xinyang|CN|Queshan Air Base;信阳明港机场
YIH|M|Yichang Sanxia Airport|Yichang (Xiaoting)|CN|
HAK|L|Haikou Meilan International Airport|Haikou (Meilan)|CN|
BAR|M|Qionghai Bo'ao Airport|Qionghai (Basuo)|CN|
SYX|L|Sanya Phoenix International Airport|Sanya (Tianya)|CN|
RGO|M|Orang (Chongjin) Airport|Hoemun-ri|KP|K-33;Hoemun Airfield
FNJ|L|Pyongyang Sunan International Airport|Pyongyang|KP|North Korea;no commercial flights.
DSO|M|Sondok Airport|Sŏndŏng-ni|KP|
WOS|M|Wonsan Kalma Airport|Wonsan|KP|
DNH|L|Dunhuang Mogao International Airport|Dunhuang|CN|
HXD|M|Haixi Delingha Airport|Delingha|CN|
GMQ|M|Golog Maqên Airport|Golog (Maqên)|CN|Guoluo Maqin;Maqên;Maqin
GOQ|M|Golmud Airport|Golmud|CN|
GYU|M|Guyuan Liupanshan Airport|Guyuan (Yuanzhou)|CN|
HTT|M|Huatugou Airport|Mengnai|CN|
HZG|M|Hanzhong Chenggu Airport|Hanzhong (Chenggu)|CN|
INC|L|Yinchuan Hedong International Airport|Yinchuan|CN|银川;银川河东国际机场，宁夏
JIC|M|Jinchang Jinchuan Airport|Jinchang|CN|
JGN|L|Jiayuguan International Airport|Jiayuguan|CN|
LHW|L|Lanzhou Zhongchuan International Airport|Lanzhou (Yongdeng)|CN|Datong Air Base;兰州中川国际机场
LNL|M|Longnan Chengzhou Airport|Longnan (Cheng)|CN|
IQN|M|Qingyang Xifeng Airport|Qingyang (Xifeng)|CN|Dingxi Air Base
THQ|M|Tianshui Maijishan Airport|Tianshui (Maiji)|CN|Tianshui Air Base;天水麦积山机场
GXH|M|Gannan Xiahe Airport|Gannan (Xiahe)|CN|Hezuo
XNN|L|Xining Caojiabao International Airport|Haidong (Huzhu Tu Autonomous County)|CN|Caojiabu;Caojiapu
XIY|L|Xi'an Xianyang International Airport|Xi'an|CN|西安咸阳国际机场;Xian;Xianyang;Xi'an
ENY|M|Yan'an Nanniwan Airport|Yan'an (Baota)|CN|
UYN|M|Yulin Yuyang Airport|Yulin|CN|
YUS|M|Yushu Batang Airport|Yushu (Batang)|CN|
ZHY|M|Zhongwei Shapotou Airport|Zhongwei (Shapotou)|CN|
YZY|M|Zhangye Ganzhou Airport|Zhangye (Ganzhou)|CN|Zhangye Southeast Air Base;张掖甘州机场
AVK|M|Arvaikheer Airport|Arvaikheer|MN|
LTI|M|Altai Airport|Altai|MN|
BYN|M|Bayankhongor Airport|Bayankhongor|MN|
UGA|M|Bulgan Airport|Bulgan|MN|
COQ|M|Choibalsan Airport||MN|
UBN|L|Ulaanbaatar Chinggis Khaan International Airport|Ulaanbaatar (Sergelen)|MN|Khöshig Valley
DLZ|M|Dalanzadgad Airport|Dalanzadgad|MN|
HVD|M|Khovd Airport|Khovd|MN|Hovd;Kobdo
MXV|M|Mörön Airport|Mörön|MN|Muren;Murun
ULO|M|Ulaangom Airport|Ulaangom|MN|
ULG|M|Ölgii Mongolei International Airport|Ölgii|MN|Ulgii Mongolei
BSD|M|Baoshan Yunrui Airport|Baoshan (Longyang)|CN|Baoshan Yunduan Airport
CWJ|M|Cangyuan Washan Airport|Lincang (Cangyuan)|CN|
DLU|M|Dali Fengyi Airport|Dali (Xiaguan)|CN|Dali Air Base
DIG|M|Diqing Shangri-La Airport|Diqing (Shangri-La)|CN|
JHG|L|Xishuangbanna Gasa International Airport|Jinghong (Gasa)|CN|Sipsong Panna
JMJ|M|Lancang Jingmai Airport|Pu'er (Lancang)|CN|
LNJ|M|Lincang Boshang Airport|Lincang|CN|Lintsang Airfield
LJG|L|Lijiang Sanyi International Airport|Lijiang|CN|Yunlong Air Base;丽江三义机场
LUM|M|Dehong Mangshi International Airport|Dehong (Mangshi)|CN|
KMG|L|Kunming Changshui International Airport|Kunming|CN|
XMN|L|Xiamen Gaoqi International Airport|Xiamen|CN|厦门高崎国际机场
AQG|M|Anqing Tianzhushan Airport / Anqing North Air Base|Anqing|CN|
CZX|M|Changzhou Benniu International Airport|Changzhou|CN|
KHN|L|Nanchang Changbei International Airport|Nanchang|CN|
DOY|M|Dongying Shengli Airport|Dongying (Kenli)|CN|Dongying Air Base;Dongying Yong'an Airport
FUG|M|Fuyang Xiguan Airport|Yingzhou, Fuyang|CN|
FOC|L|Fuzhou Changle International Airport|Fuzhou (Changle)|CN|
HGH|L|Hangzhou Xiaoshan International Airport|Hangzhou|CN|Hang Zhou;杭州萧山国际机场
HZA|M|Heze Mudan Airport|Heze (Dingtao)|CN|
JDZ|M|Jingdezhen Luojia Airport|Jingdezhen|CN|Fouliang Air Base
JNG|M|Jining Da'an Airport|Jining|CN|济宁大安机场，济宁
TNA|L|Jinan Yaoqiang International Airport|Jinan (Licheng)|CN|
JUZ|M|Quzhou Airport|Quzhou (Kezheng)|CN|
LYG|L|Lianyungang Huaguoshan International Airport|Lianyungang|CN|
LCX|M|Liancheng Guanzhishan Airport|Longyan (Liancheng)|CN|Liancheng Air Base
HYN|M|Taizhou Luqiao Airport|Taizhou (Luqiao)|CN|
LYI|M|Linyi Qiyang Airport|Linyi (Hedong)|CN|
NGB|L|Ningbo Lishe International Airport|Ningbo|CN|
NKG|L|Nanjing Lukou International Airport|Nanjing|CN|
NTG|M|Nantong Xingdong International Airport|Nantong (Tongzhou)|CN|
HFE|L|Hefei Xinqiao International Airport|Hefei|CN|合肥，合肥新桥机场
PVG|L|Shanghai Pudong International Airport|Shanghai (Pudong)|CN|上海;上海浦东国际机场;浦东;上海浦東国際空港;浦東;浦东
TAO|L|Qingdao Jiaodong International Airport|Qingdao (Jiaozhou)|CN|
JJN|L|Quanzhou Jinjiang International Airport|Quanzhou|CN|Jinjiang Air Base;Chin Chiang;Qingyang
RIZ|M|Rizhao Shanzihe Airport|Rizhao (Donggang)|CN|
HIA|L|Huai'an Lianshui Airport|Huai'an|CN|Huaian;淮安;淮安涟水机场
SQJ|M|Sanming Shaxian Airport|Sanming (Sha)|CN|
SQD|M|Shangrao Sanqingshan Airport|Shangrao (Hengfeng)|CN|
SHA|L|Shanghai Hongqiao International Airport|Shanghai (Minhang)|CN|上海;上海虹桥;上海虹桥国际机场;上海虹橋空港;虹橋;虹桥
TXN|L|Huangshan Tunxi International Airport|Huangshan|CN|
WHA|M|Wuhu Xuanzhou Airport|Wuhu|CN|
WEF|M|Weifang Nanyuan Airport|Weifang (Kuiwen)|CN|
WEH|M|Weihai Dashuibo Airport|Weihai|CN|Dashuipo;Yancheng Air Base
WUX|L|Sunan Shuofang International Airport|Wuxi|CN|Wuxi Airport
WUS|M|Nanping Wuyishan Airport|Wuyishan|CN|
WNZ|L|Wenzhou Longwan International Airport|Wenzhou (Longwan)|CN|温州永强机场;Wenzhou Yongqiang Airport
XUZ|M|Xuzhou Guanyin International Airport|Xuzhou|CN|
YTY|M|Yangzhou Taizhou Airport|Yangzhou|CN|Yangtai Airport
YIC|M|Yichun Mingyueshan Airport|Yichun|CN|
YNZ|L|Yancheng Nanyang International Airport|Yancheng (Tinghu)|CN|
YNT|L|Yantai Penglai International Airport|Yantai|CN|
YIW|L|Yiwu Airport|Yiwu/Jinhua|CN|Jinhua
HSN|L|Zhoushan Putuoshan International Airport|Zhoushan|CN|
NGQ|M|Ngari Gunsa Airport|Shiquanhe|CN|Ali Airport
AVA|M|Anshun Huangguoshu Airport|Anshun (Xixiu)|CN|
BPX|M|Qamdo Bangda Airport|Bangda|CN|
BFJ|M|Bijie Feixiong Airport|Bijie|CN|
CKG|L|Chongqing Jiangbei International Airport|Chongqing|CN|
DZH|M|Dazhou Jinya Airport|Dazhou (Dachuan)|CN|
DCY|M|Daocheng Yading Airport|Garzê (Daocheng)|CN|
GYS|M|Guangyuan Panlong Airport|Guangyuan (Lizhou)|CN|
KWE|L|Guiyang Longdongbao International Airport|Guiyang (Nanming)|CN|Kaiyang Guiyang Air Base;Guiyang Air Base
JZH|M|Jiuzhai Huanglong Airport|Ngawa (Songpan)|CN|Aba
KGT|M|Kangding Airport|Garzê (Kangding)|CN|
KJH|M|Kaili Huangping Airport|Kaili  (Huangping)|CN|
LXA|L|Lhasa Gonggar International Airport|Shannan (Gonggar)|CN|
LZO|M|Luzhou Yunlong Airport|Luzhou (Yunlong)|CN|
WMT|M|Zunyi Maotai Airport|Zunyi|CN|
MIG|M|Mianyang Nanjiao Airport|Mianyang (Fucheng)|CN|
HZH|M|Liping Airport|Liping|CN|
LZY|M|Nyingchi Mainling Airport|Nyingchi (Mainling)|CN|Linzhi;Kang Ko
LPF|M|Liupanshui Yuezhao Airport|Liupanshui (Zhongshan)|CN|
JIQ|M|Qianjiang Wulingshan Airport|Qianjiang|CN|Zhoubai
RKZ|L|Xigaze Peace Airport / Shigatse Air Base|Xigazê (Samzhubzê)|CN|
TCZ|M|Tengchong Tuofeng Airport|Baoshan (Tengchong)|CN|
TFU|L|Chengdu Tianfu International Airport|Chengdu (Jianyang)|CN|
TEN|M|Tongren Fenghuang Airport|Tongren (Daxing)|CN|
CTU|L|Chengdu Shuangliu International Airport|Chengdu (Shuangliu)|CN|成都双流国际机场
CQW|M|Chongqing Xiannüshan Airport|Wulong|CN|
XIC|M|Xichang Qingshan Airport|Liangshan (Xichang)|CN|
YBP|M|Yibin Wuliangye Airport|Yibin (Cuiping)|CN|
ACX|M|Xingyi Wanfenglin Airport|Xingyi|CN|
PZI|M|Panzhihua Bao'anying Airport|Panzhihua (Renhe)|CN|Xining Air Base;攀枝花保安营机场
ZYI|M|Zunyi Xinzhou Airport|Zunyi|CN|
AKU|M|Aksu Hongqipo Airport|Aksu (Onsu)|CN|Ak-su;Akshu;Aqsu;Bharuka;Po-lu-chia;Aksu Wensu Air Base;Onsu
AAT|M|Altay Xuedu Airport|Altay|CN|Altay Air Base
BPL|M|Bole Alashankou Airport|Bole|CN|
IQM|M|Qiemo Yudu Airport|Qiemo|CN|Cherchen;Qarqan
FYN|M|Fuyun Koktokay Airport|Fuyun|CN|
HMI|M|Hami Airport|Hami|CN|Kumul;Qumul
KRL|M|Korla Licheng Airport|Korla|CN|
KJI|M|Burqin Kanas Airport|Burqin|CN|
NLT|M|Xinyuan Nalati Airport|Xinyuan|CN|
RQA|M|Ruoqiang Loulan Airport|Ruoqiang Town|CN|
QSZ|M|Shache Airport|Shache|CN|Yarkant;Yeerqiang
KHG|L|Kashgar Laining International Airport|Kashgar|CN|Kashi Airport;喀什徕宁国际机场;喀什机场
TLQ|M|Turpan Jiaohe Airport|Turpan|CN|
HTN|M|Hotan Airport|Hotan|CN|Khotan;Heitan Air Base
URC|L|Ürümqi Tianshan International Airport|Ürümqi|CN|Urumqi Diwopu Airport;Diwopu;乌鲁木齐天山国际机场;乌鲁木齐;乌鲁木齐地窝堡机场
YIN|M|Ili Yining International Airport|Ili (Yining / Ghulja)|CN|Ghulja;Ili
AOG|M|Anshan Teng'ao Airport / Anshan Air Base|Anshan|CN|
DBC|M|Baicheng Chang'an Airport|Baicheng|CN|
NBS|M|Changbaishan Airport|Baishan|CN|
CGQ|L|Changchun Longjia International Airport|Changchun|CN|
CHG|M|Chaoyang Airport|Shuangta, Chaoyang|CN|
DDG|M|Dandong Langtou International Airport|Dandong (Zhenxing)|CN|
DTU|M|Wudalianchi Dedu Airport|Heihe|CN|
FYJ|M|Fuyuan Dongji Airport|Fuyuan|CN|
HRB|L|Harbin Taiping International Airport|Harbin|CN|
HEK|M|Heihe Aihui Airport|Heihe|CN|
JGD|M|Daxing'anling Elunchun Airport|Jiagedaqi|CN|Jagdaqi;Jiagedaqi
JMU|M|Jiamusi Songjiang International Airport|Jiamusi|CN|Jiamusi Dongjiao Airport;佳木斯;佳木斯东郊机场;佳木斯松江机场
JSJ|M|Jiansanjiang Shidi Airport|Jiansanjiang|CN|
JXA|M|Jixi Xingkaihu Airport|Jixi|CN|
JNZ|M|Jinzhou Bay Airport|Jinzhou (Linghai)|CN|
LDS|M|Yichun Lindu Airport|Yichun|CN|Yichun Shi Airport
MDG|M|Mudanjiang Hailang International Airport|Mudanjiang|CN|Mudanjiang
OHE|M|Mohe Gulian Airport|Mohe|CN|
NDG|L|Qiqihar Sanjiazi Airport|Qiqihar|CN|齐齐哈尔;齐齐哈尔三家子机场
YSQ|M|Songyuan Chaganhu Airport|Qian Gorlos Mongol Autonomous County|CN|
DLC|L|Dalian Zhoushuizi International Airport|Dalian (Ganjingzi)|CN|Dalian Air Base
TNH|M|Tonghua Sanyuanpu Airport|Tonghua|CN|Tonghua Liuhe Airport
SHE|L|Shenyang Taoxian International Airport|Shenyang|CN|沈阳;沈阳桃仙国际机场
YNJ|M|Yanji Chaoyangchuan Airport|Yanji|CN|
YKH|M|Yingkou Lanqi Airport|Yingkou (Laobian)|CN|
TXL|M|Berlin Tegel Airport|Berlin|DE|Tegel;Otto Lilienthal
SXF|M|Berlin Schönefeld Airport|Berlin|DE|Schönefeld;Schoenefeld`;

// メールでよく使われる呼び名（正式名と違うもの）
const ALIAS: Record<string, string[]> = {
  FRA: ['frankfurt'], MUC: ['munich', 'munchen', 'muenchen'], ZRH: ['zurich', 'zuerich'], VIE: ['vienna', 'wien'], CPH: ['copenhagen', 'kobenhavn'], PRG: ['prague', 'praha'], WAW: ['warsaw', 'warszawa'],
  JFK: ['kennedy', 'nyc kennedy', 'new york jfk'], LGA: ['laguardia', 'la guardia', 'nyc laguardia'], EWR: ['newark', 'newark liberty'], ORD: ['ohare', 'o hare', 'chicago ohare'], MDW: ['midway'],
  DCA: ['reagan national', 'washington national'], IAD: ['dulles'], BWI: ['baltimore washington'], IAH: ['houston bush', 'intercontinental houston', 'houston intercontinental'], HOU: ['houston hobby', 'hobby'],
  DAL: ['dallas love field', 'love field'], DFW: ['dallas fort worth'], LHR: ['heathrow'], LGW: ['gatwick'], STN: ['stansted'], LTN: ['luton'], CDG: ['roissy'], ORY: ['orly'],
  FCO: ['fiumicino', 'rome fiumicino'], MXP: ['malpensa'], LIN: ['linate'], HND: ['haneda', '羽田'], NRT: ['narita', '成田'], KIX: ['kansai', '関空'], ITM: ['itami', '伊丹'],
};
type A = { code: string; large: boolean; city: string; phrases: string[] };
let index: A[] | null = null;
const GENERIC = new Set(['airport', 'international', 'intl', 'aeroporto', 'aeropuerto', 'aeroport', 'aéroport', 'flughafen', 'lufthavn', 'flygplats', 'lotnisko', 'regional', 'municipal', 'county', 'the', 'of', 'de', 'del', 'la', 'le', 'di', 'da', 'do', 'el', 'field', 'airfield', 'air', 'base', 'national', 'domestic', 'terminal']);
export const fold = (s: string) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
function build(): A[] {
  // 大きな空港のある都市名（「Manchester-Boston」の Boston で MHT にしない）
  const bigCities = new Set(DATA.split('\n').filter((l) => l.split('|')[1] === 'L').map((l) => fold(l.split('|')[3].replace(/\(.*\)/, '').split(',')[0])));
  return DATA.split('\n').map((l) => {
    const [code, size, name, city, , kw] = l.split('|');
    const c = fold(city.replace(/\(.*\)/, '').split(',')[0]);
    const cityWords = new Set(c.split(' '));
    const own = fold(name).split(' ').filter((w) => w && !GENERIC.has(w) && !cityWords.has(w)).join(' ');
    const weak = /^(san|santa|santo|sao|são|saint|st|ste|new|north|south|east|west|port|puerto|porto|fort|lake|city|island|islands|grand|great|little|upper|lower|el|al|bay|beach|mount|mt|ciudad|villa|cape|cabo|isla|ile|isle|old|royal|marine|naval|army|memorial|downtown|central|metro|metropolitan)$/.test(own);
    const phrases = [weak || (bigCities.has(own) && own !== c) ? '' : own, ...(kw ? kw.split(';').map((k) => fold(k).split(' ').filter((w) => w && !GENERIC.has(w)).join(' ')).filter((k) => !bigCities.has(k) && k !== c) : []), ...(ALIAS[code] ?? [])].filter((x) => x && x.length >= 3);
    return { code, large: size === 'L', city: c, phrases };
  });
}
const has = (hay: string, needle: string) => (/[\u3040-\u9fff\uac00-\ud7af]/.test(needle) ? hay.includes(needle) : (' ' + hay + ' ').includes(' ' + needle + ' '));
/** 文の中の空港名から3文字コードを探す。見つからない・決められないときは undefined */
export function airportCode(text: string): string | undefined {
  const m = text.match(/\(([A-Z]{3})\)|\b([A-Z]{3})\b(?=\s*$)/);
  if (m) return m[1] ?? m[2];
  index ??= build();
  const t = fold(text).split(' ').filter((w) => !GENERIC.has(w)).join(' ');
  if (!t) return undefined;
  // 空港そのものの名前（Heathrow・Tegel・Charles de Gaulle・羽田）を優先。長く一致した方
  let best: A | undefined;
  let len = 0;
  for (const a of index) for (const p of a.phrases) if (p.length > len || (p.length === len && a.large && !best?.large)) if (has(t, p) && !(!p.includes(' ') && /^(york|jersey|orleans|haven|delhi|england|zealand|mexico|hampshire|brunswick|caledonia|castle)$/.test(p) && has(t, 'new ' + p))) ((best = a), (len = p.length));
  if (best) return best.code;
  // 都市名だけ：その都市に大きな空港が1つだけならそれ
  const byCity = index.filter((a) => a.city && has(t, a.city));
  const large = byCity.filter((a) => a.large);
  if (large.length === 1) return large[0].code;
  if (!large.length && byCity.length === 1) return byCity[0].code;
  return undefined;
}

let codes: Set<string> | null = null;
/** 実在する空港の3文字コードか（PDF の表で「HND」だけ書いてあるとき用） */
export function isAirportCode(c: string): boolean {
  codes ??= new Set(DATA.split('\n').map((l) => l.slice(0, 3)));
  return codes.has(c);
}
