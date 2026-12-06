/**
 * ModelColor Pro — Complete Color Conversion Database
 * Source: AK Real Colors Conversion Chart (tabella di conversione.pdf, 4 pages, 251 entries)
 */

window.BRAND_META = {
  humbrol: {
    key: 'humbrol',
    label: 'Humbrol',
    category: 'enamel',
    categoryLabel: 'Smalto (Enamel)',
    thinner: 'White Spirit',
    dilType: 'enamel',
    hint: 'Es. 33, 34, 67, 116, 155, 160, 240 (Smalti Enamel)'
  },
  revell: {
    key: 'revell',
    label: 'Revell Enamel',
    category: 'enamel',
    categoryLabel: 'Smalto (Revell Email Color)',
    thinner: 'White Spirit',
    dilType: 'enamel',
    hint: 'Es. 08, 05, 16, 36, 46, 65, 78, 99, 301, 361 (Smalti Enamel)'
  },
  modelMasterEnamel: {
    key: 'modelMasterEnamel',
    label: 'Model Master Enamel',
    category: 'enamel',
    categoryLabel: 'Smalto (Enamel)',
    thinner: 'White Spirit',
    dilType: 'enamel',
    hint: 'Serie Enamel 15xx, 17xx, 20xx, 21xx, 27xx (es. 1749, 2094)'
  },
  ak: {
    key: 'ak',
    label: 'AK Real Colors',
    category: 'acrylic-alcohol',
    categoryLabel: 'Acrilico Lacca (non ad acqua)',
    thinner: 'Alcool Isopropilico / Lacquer Thinner',
    dilType: 'acrylic-alcohol',
    hint: 'Es. RC001, RC026, RC060, RC265, RC500'
  },
  tamiya: {
    key: 'tamiya',
    label: 'Tamiya',
    category: 'acrylic-alcohol',
    categoryLabel: 'Acrilico non ad acqua (base alcolica)',
    thinner: 'Alcool Isopropilico (IPA)',
    dilType: 'acrylic-alcohol',
    hint: 'Es. XF-1, XF-60, XF-63, X-10, XF-20'
  },
  mrHobby: {
    key: 'mrHobby',
    label: 'Mr. Hobby (GSI)',
    category: 'acrylic-alcohol',
    categoryLabel: 'Acrilico non ad acqua (H Aqueous / C Lacca)',
    thinner: 'Alcool Isopropilico (H) / Lacquer (C)',
    dilType: 'acrylic-alcohol',
    hint: 'Es. C33, H12, H403, C304, H70'
  },
  mrPaint: {
    key: 'mrPaint',
    label: 'Mr. Paint (MRP)',
    category: 'acrylic-alcohol',
    categoryLabel: 'Acrilico Lacca (pre-diluito aerografo)',
    thinner: 'Lacquer Thinner / Alcool Isopropilico',
    dilType: 'acrylic-alcohol',
    hint: 'Es. MRP-005, MRP-037, MRP-038, MRP-050, MRP-064, MRP-110'
  },
  vallejo: {
    key: 'vallejo',
    label: 'Vallejo',
    category: 'acrylic-water',
    categoryLabel: 'Acrilico ad acqua (Model Air / Color)',
    thinner: 'NO Alcool Isopropilico (Acqua / Diluente acrilico)',
    dilType: 'acrylic-water',
    hint: 'Es. 71.057, 71.025, 71.043, 70.930'
  },
  lifecolor: {
    key: 'lifecolor',
    label: 'Lifecolor',
    category: 'acrylic-water',
    categoryLabel: 'Acrilico ad acqua',
    thinner: 'NO Alcool Isopropilico (Acqua / Diluente acrilico)',
    dilType: 'acrylic-water',
    hint: 'Es. LC02, UA001, UA204, UA504'
  },
  hataka: {
    key: 'hataka',
    label: 'Hataka',
    category: 'acrylic-water',
    categoryLabel: 'Acrilico ad acqua (Red/Blue) / Lacca (Orange)',
    thinner: 'NO Alcool su base acqua',
    dilType: 'acrylic-water',
    hint: 'Es. HTK-_100, HTK-_244, HTK-_023'
  },
  modelMasterAcryl: {
    key: 'modelMasterAcryl',
    label: 'Model Master Acryl',
    category: 'acrylic-water',
    categoryLabel: 'Acrilico ad acqua',
    thinner: 'NO Alcool Isopropilico (Acqua / Diluente acrilico)',
    dilType: 'acrylic-water',
    hint: 'Serie Acryl 46xx, 47xx, 48xx (es. 4768, 4796)'
  }
};

// Helper to split Model Master "1749 / 4768" into Enamel (<4000) and Acryl (>=4000)
window.splitModelMaster = function (mmStr) {
  if (!mmStr) return { enamel: '', acryl: '' };
  const parts = mmStr.split('/').map(s => s.trim()).filter(Boolean);
  const enamel = [];
  const acryl = [];
  for (const p of parts) {
    const num = parseInt(p, 10);
    if (!isNaN(num) && num >= 4000) {
      acryl.push(p);
    } else {
      enamel.push(p);
    }
  }
  return { enamel: enamel.join(' / '), acryl: acryl.join(' / ') };
};

// Compact tuple format:
// [ref, name, hex, standard, mrHobby, tamiya, vallejo, hataka, humbrol, modelMaster, lifecolor]
const RAW_COLOR_DATA = [
  // ==================== PAGE 1 (RC001 - RC060) ====================
  ['RC001','Flat Black','#1c1d1f','RAL 9005 (Modern RAL 840 HR)','C33 / H12','XF-1','71.057','HTK-_100','33','1749 / 4768','LC02'],
  ['RC002','Cream White','#ece8dc','RAL 9001 (Modern RAL 840 HR)','','','71.270','HTK-_307','','',''],
  ['RC003','White Grey','#d8d8d2','RAL 9002 (Modern RAL 840 HR)','','','71.119','','','',''],
  ['RC004','Flat White','#f4f4f2','RAL 9003 (Modern RAL 840 HR)','C62 / H11','XF-2','71.001','','34','1768 / 4769','LC01'],
  ['RC005','Signal Red','#b42327','RAL 3020 (Modern RAL 840 HR)','C79 / H23','','71.003','HTK-_103','238','',''],
  ['RC006','Red','#a32625','RAL 3000 (Modern RAL 840 HR)','H13','XF-7','71.269','HTK-_132','19','2733','LC06'],
  ['RC007','Yellow','#eab722','RAL 1003 (Modern RAL 840 HR)','C329 / H329','X-8','71.135','HTK-_107','','',''],
  ['RC008','Maize Yellow','#d99b1e','RAL 1006 (Modern RAL 840 HR)','H34','','71.033','','','',''],
  ['RC009','Orange','#cf5a1f','RAL 2004 (Modern RAL 840 HR)','C59 / H14','X-6','71.083','HTK-_704','18','','LC05'],
  ['RC010','Pure Blue','#1f4d85','RAL 5005 (Modern RAL 840 HR)','','','70.930','HTK-_102','25','',''],
  ['RC011','Blue','#284a68','RAL 5001 (Modern RAL 840 HR)','','','','','','',''],
  ['RC012','Pure Green','#2d6d42','RAL 6037 (Modern RAL 840 HR)','','','','','','',''],
  ['RC013','Off White','#dfd8c7','','C69 / H21','','','','','4874',''],
  ['RC014','Buff','#b9a786','','C336 / H336','XF-57','','HTK-_262','168','',''],
  ['RC015','Gun Metal (Metallic)','#3d4043','','C78 / H28','X-10','71.073','HTK-_106','201','1795 / 4681','LC26'],
  ['RC016','Ochre','#9c7d3b','','','','','','','','LC64'],
  ['RC017','Pale Blue','#7f95a6','','','','','','','',''],
  ['RC018','Pale Sand','#c8ba99','','','','70.837','','','',''],
  ['RC019','Deck Tan','#aba18d','','C321 / H321','XF-55','','','','',''],
  ['RC020','Aluminium (Metallic)','#b9bec2','','','XF-16','71.062','HTK-_078','56','1781 / 4677','LC24'],
  ['RC021','Pale Grey','#9ca2a6','','','','','','','',''],
  ['RC022','Rubber Black','#2a2b2d','','C137 / H77','XF-85','71.315','','','1583','UA733'],
  ['RC023','Olive Drab No.9 / No.22','#4d513b','','C12 / H52','','','HTK-_018','','2050 / 4842',''],
  ['RC024','Olive Drab Faded','#67684f','','','','','','','','UA003'],
  ['RC025','Dark Olive Drab No.31','#3c4030','','','','','','','',''],
  ['RC026','Olive Drab','#545840','FS 34087','C304 / H304','','71.043','HTK-_065','155','1711 / 4728','UA523'],
  ['RC027','Forest Green','#3d4e3b','FS 34079','C309 / H309','XF-65','71.294','HTK-_016','116','1710 / 4726','UA001'],
  ['RC028','Interior Green','#687c54','FS 34151','C351 / H58','','71.137','HTK-_211','','1715 / 4736','UA004'],
  ['RC029','No.5 Earth Brown','#4e4135','FS 30099','','','71.290','HTK-_256','','','UA087'],
  ['RC030','No.6 Earth Yellow','#a89262','FS 30257','','','71.291','HTK-_212','63','','UA081'],
  ['RC031','No.8 Earth Red','#724437','FS 30117','C43 / H37','','71.293','HTK-_213','186','1701 / 4707','UA306'],
  ['RC032','Desert Sand','#baa37c','FS 30279','H346','','71.140','HTK-_068','250','2053','UA089'],
  ['RC033','Khaki Green No.3','#5e5b43','','','','71.330','HTK-_064','','',''],
  ['RC034','S.C.C. 1A Brown','#4a3931','','','','71.039','HTK-_077','','','UA274'],
  ['RC035','S.C.C. 2 Brown','#69533f','','','','71.038','HTK-_076','','','UA273'],
  ['RC036','S.C.C. 14 Blue Black','#292d31','','','','','','','','UA271'],
  ['RC037','S.C.C. 15 Olive Drab','#4f563e','','','','71.016','HTK-_110','','','UA270'],
  ['RC038','BSC No.28 Silver Grey','#8a9188','','','','71.401','','','','UA264'],
  ['RC039','BSC No.34 Slate','#555e5a','','','','71.012','','','','UA265'],
  ['RC040','BSC No.61 Light Stone','#c4b58b','','','','71.143','','','','UA266'],
  ['RC041','BSC No.64 Portland Stone','#c9be9e','','','','71.288','','','','UA267'],
  ['RC042','British Dark Olive Green PFI','#424a38','','','','','','','','UA269'],
  ['RC043','British Desert Pink ZI','#c49a80','','','','71.400','','','','UA268'],
  ['RC044','British Light Mud','#9a886b','','','','71.284','','','','UA272'],
  ['RC045','BSC No.49 Light Purple Brown','#664d47','','','','71.402','','','',''],
  ['RC046','Elfenbein – Ivory','#d7caa8','RAL 1001','','','71.075','HTK-_184','','2104 / 4805',''],
  ['RC047','Olivgrün – Olive Green','#525c44','RAL 6003','H405','','71.092','HTK-_169','','2149 / 4862','UA206'],
  ['RC048','Feldgray – Field Grey','#4c5247','RAL 6006','','','71.268','HTK-_151','','2148 / 4860',''],
  ['RC049','Grün – Green','#3b4635','RAL 6007','','','71.019','HTK-_298','','',''],
  ['RC050','Dunkelgrün – Dark Green','#333f32','RAL 6009','','','','','','',''],
  ['RC051','Marinegrau – Navy Grey','#6a6e64','RAL 7002','','','','','','',''],
  ['RC052','Grau – Grey','#74776c','RAL 7003','','','','','','',''],
  ['RC053','Graugrün – Grey Green','#756e54','RAL 7008','','','71.116','HTK-_304','','2098','UA212'],
  ['RC054','Hellgrau – Light Grey','#6c7168','RAL 7009','','','','','','','UA233'],
  ['RC055','Blaugrau – Blue Grey','#485056','RAL 7016','','','71.115','HTK-_300','','2101','UA208'],
  ['RC056','Dunkelbraun – Dark Brown','#4b4844','RAL 7017','','','','','','','UA210'],
  ['RC057','Dunkelgrau – Dark Grey','#3f4346','RAL 7021','H401','XF-63','71.056','HTK-_164','67','2094 / 4795','UA207'],
  ['RC058','Grau – Grey','#8d8876','RAL 7027','H404','','71.118','HTK-_306','','2103','UA202'],
  ['RC059','Dunkelgelb nach Muster','#a49468','','','','','HTK-_310','','',''],
  ['RC060','Dunkelgelb – Dark Yellow','#b4a26f','RAL 7028','H403','XF-60','71.025','HTK-_244','','2095 / 4796','UA204'],

  // ==================== PAGE 2 (RC061 - RC105, RC206 - RC223) ====================
  ['RC061','Dunkelgelb Ausgabe 1944 – Dark Yellow 1944 Variant','#b9a774','RAL 7028','','','','HTK-_250','','',''],
  ['RC062','Dunkelgelb – Dark Yellow (variation)','#a8986c','RAL 7028','','','','','','',''],
  ['RC063','Gelbraun – Yellow Brown','#967b4d','RAL 8000','','','71.272','HTK-_303','','2099','UA203'],
  ['RC064','Erdgelb – Earth Yellow','#7d5940','RAL 8002','','','71.420','HTK-_297','','2100','UA209'],
  ['RC065','Braun – Brown','#573b2c','RAL 8010','','','71.038','HTK-_299','','',''],
  ['RC066','Rot (Rotbraun) – Red (Red Brown)','#773b2f','RAL 8013','','','','','','2165',''],
  ['RC067','Rot (Rotbraun) – Red (Red Brown)','#6c342b','RAL 8012','C43 / H47','','71.271','HTK-_175','','2152 / 4861','UA211'],
  ['RC068','Rotbraun – Red Brown','#59382e','RAL 8017','H406','XF-9','71.041','HTK-_147','160','2096 / 4797','UA205'],
  ['RC069','Braun – Brown','#9f8461','RAL 8020','H402','','71.117','HTK-_305','','2102','UA201'],
  ['RC070','Common Protective ZO','#50593c','','','','','HTK-_316','','',''],
  ['RC071','Black 6RP','#242627','','','','','HTK-_041','','',''],
  ['RC072','Protective K','#55623d','','C511','','','','','',''],
  ['RC073','Protective 4BO','#53603e','','C512','','71.017','HTK-_251','','','UA248'],
  ['RC074','Dark Brown 6K','#564234','','','','71.282','HTK-_317','','',''],
  ['RC075','Sand 7K','#a4926c','','','','71.283','HTK-_318','','','UA242'],
  ['RC076','Protective Green 1920s – 1930s','#4a593c','','','','','','','',''],
  ['RC077','ZB AU Basic Protector','#596444','','','','71.281','HTK-_246','','',''],
  ['RC078','APC Interior Green','#9ab8a0','FS 24533','','XF-21','','HTK-_239','23','',''],
  ['RC079','CARC Tan 686A','#bba580','FS 33446','','','71.122','HTK-_238','','2136 / 4812',''],
  ['RC080','NATO Green','#47533d','RAL 6031-F9','C519','XF-67','71.250','HTK-_152','','2173','UA303'],
  ['RC081','NATO Brown','#594336','RAL 8027-F9','C520','XF-68','71.249','HTK-_188','','2174','UA302'],
  ['RC082','NATO Black','#2f3234','RAL 9021-F9','C521','XF-69','71.251','HTK-_125','','','UA301'],
  ['RC083','Green','#4b5c42','FS 34102','C303 / H303','','71.289','HTK-_021','117','1713 / 4734','UA002'],
  ['RC084','Sand','#bba883','FS 30277','','','71.138','HTK-_210','187','4711','UA019'],
  ['RC085','Field Drab','#6f6148','FS 30118','C55 / H81','','71.139','HTK-_209','','1702 / 4708','UA016'],
  ['RC086','Gelboliv Initial','#50563c','RAL 6014','','','','','','',''],
  ['RC087','Gelboliv Late','#4d533d','RAL 6014 (Modern RAL 840 HR)','','','','HTK-_193','','2175',''],
  ['RC088','Sandbeige','#b7a582','RAL 1039-F9','','','71.244','HTK-_278','','',''],
  ['RC089','Graubeige – Grey Beige','#958c79','RAL 1040-F9','','','71.245','HTK-_279','','',''],
  ['RC090','Helloliv – Light Olive','#6c7353','RAL 6040-F9','','','71.247','HTK-_281','','',''],
  ['RC091','Tarngrau – Camo Grey','#6b706c','RAL 7050-F9','','','71.248','HTK-_089','','',''],
  ['RC092','Sandbraun – Sand Brown','#806b52','RAL 8031-F9','','','71.246','HTK-_280','','',''],
  ['RC093','British Sand Yellow','#bba574','','','','','','','2137 / 4813',''],
  ['RC094','IDF Modern Grey','#828070','','C530','','','','','2138',''],
  ['RC095','IDF Sand Grey 1970s-1980s','#958e78','','C529','','71.142','','','','UA902'],
  ['RC096','IDF Early Sand Yellow','#a89b79','','C528','','71.141','','','','UA901'],
  ['RC097','UAE Dull Sand','#baa88a','','','','','','','',''],
  ['RC098','Russian Modern Green','#4a5a41','','','','','','','',''],
  ['RC099','Russian Greyish Yellow','#a59e7d','','','','','','','',''],
  ['RC100','Russian Grey Green','#596557','','','','','','','',''],
  ['RC101','Egyptian Desert Sand','#c2aa80','','','','','','','',''],
  ['RC102','Syrian Rep. Guard Desert Yellow','#b79d6c','','','','','','','',''],
  ['RC103','Libyan Army Desert Grey','#989486','','','','','','','',''],
  ['RC104','Iraqi Army Desert Sand','#b69d76','','','','','','','',''],
  ['RC105','Spanish Green','#4e5b47','','','','','','','',''],
  ['RC206','Russian Cockpit Turquoise','#489d9c','','C391','','71.331','HTK-_047','','2135',''],
  ['RC207','Leuchtorange – Luminous Orange','#ea5420','RAL 2005 (Modern RAL 840 HR)','H98','','71.082','HTK-_194','','','LC23'],
  ['RC208','Graublau – Grey Blue','#394b5a','RAL 5008 (Modern RAL 840 HR)','C14 / H54','','71.005','HTK-_171','','',''],
  ['RC209','Olive Green / USMC Green','#4e5a42','RAL 6003 (Modern RAL 840 HR) / FS 34095','','','','HTK-_059','','1786',''],
  ['RC210','Silbergrau – Silver Grey','#8f989e','RAL 7001 (Modern RAL 840 HR)','','','','HTK-_189','','2160',''],
  ['RC211','Grüngrau – Green Grey','#666c63','RAL 7009 (Modern RAL 840 HR)','','','71.020','HTK-_225','','',''],
  ['RC212','Basaltgrau – Basalt Grey','#5c6265','RAL 7012 (Modern RAL 840 HR)','','','70.869','HTK-_192','79','',''],
  ['RC213','Steingrau – Stone Grey','#8e9088','RAL 7030 (Modern RAL 840 HR)','','','','HTK-_233','','',''],
  ['RC214','Lichtgrau – Light Grey','#c5c8c7','RAL 7035 (Modern RAL 840 HR)','','','','HTK-_191','196','',''],
  ['RC215','Staubgrau – Dusty Grey','#787d7f','RAL 7037 (Modern RAL 840 HR)','','','','HTK-_249','','',''],
  ['RC216','Quarzgrau – Quartz Grey','#6a6d6a','RAL 7039 (Modern RAL 840 HR)','','','','HTK-_248','','',''],
  ['RC217','Seidengrau – Silk Grey','#b5b5ad','RAL 7044 (Modern RAL 840 HR)','','','','HTK-_173','','',''],
  ['RC218','Olivbraun – Olive Brown','#6b5839','RAL 8008 (Modern RAL 840 HR)','','','71.032','HTK-_172','','',''],
  ['RC219','MNO 2036 Smalt Khaki Avion','#746f55','RAL 6013 (Modern RAL 840 HR)','','','','HTK-_170','','',''],
  ['RC220','Light Gull Grey','#adb2b4','FS 16440','C315 / H315','','71.121','HTK-_048','129','4692','UA025'],
  ['RC221','ADC Grey','#a5acb0','FS 16473','','','71.335','HTK-_045','','1731 / 4693','UA041'],
  ['RC222','Insignia White','#ecece8','FS 17875','C316 / H316','X-1','71.279','HTK-_049','22','1745 / 4696','LC52'],
  ['RC223','Tan','#a88d6b','FS 20400','','','71.348','HTK-_187','','2021 / 4697','UA084'],

  // ==================== PAGE 3 (RC224 - RC288) ====================
  ['RC224','Brown','#6b4d3b','FS 30140','','','71.035','HTK-_160','','1754','UA085'],
  ['RC225','Dark Tan','#8d7356','FS 30219','C310 / H310','','71.125','HTK-_012','118','1742 / 4709','UA015'],
  ['RC226','Sand','#c4b28f','FS 33531','C313 / H313','XF-59','71.327','HTK-_090','121','1706 / 4720',''],
  ['RC227','Radome Tan','#cbb997','FS 33613','C318 / H318','','71.074','','148','1709 / 4722',''],
  ['RC228','USMC Sand','#c8b99e','FS 33711','','','','HTK-_060','','','UA090'],
  ['RC229','US Army Helo Drab','#3c3f34','FS 34031','','','','HTK-_067','','2024 / 4723',''],
  ['RC230','Dull Dark Green','#3f5041','FS 34092','C302 / H302','XF-26','71.124','HTK-_056','149','1764 / 4729','UA008'],
  ['RC231','Field Green','#4a5d48','FS 34097','C340 / H340','','','','','1712',''],
  ['RC232','Pale Green','#768a6f','FS 34227','C312 / H312','','71.126','HTK-_091','120','1716 / 4739','UA060'],
  ['RC233','Green','#5f7c62','FS 34258','','','71.094','HTK-_093','','2029','UA115'],
  ['RC234','Aggressor Blue','#446d8f','FS 35109','','','71.111','HTK-_156','','2031','UA404'],
  ['RC235','Intermediate Blue','#5b6e82','FS 35164','C366 / H56','','71.299','HTK-_027','144','1720 / 4744','UA045'],
  ['RC236','Blue','#497599','FS 35190','','','70.901','','','',''],
  ['RC237','Medium Grey','#697782','FS 35237','C337 / H337','','71.114','HTK-_046','145','1721 / 4746','UA145'],
  ['RC238','Light Blue','#7fa4bf','FS 35414','','','71.008','HTK-_150','','2033','UA062'],
  ['RC239','Air Superiority Blue','#7c9db5','FS 35450','','','71.332','HTK-_155','47','','UA037'],
  ['RC240','Light Sky Blue','#9bb8c9','FS 35526','','','71.337','','','','UA061'],
  ['RC241','Duck Egg Blue','#a8bdb4','FS 35622','C314 / H314','','71.328','HTK-_092','122','1722 / 4748','UA139'],
  ['RC242','Dark Eggplant Grey','#414449','FS 36076','','','71.048','HTK-_230','','2034 / 4749',''],
  ['RC243','Grey','#4d5156','FS 36081','C301 / H301','','71.314','HTK-_030','32','1788 / 4750','UA030'],
  ['RC244','Medium Gunship Grey','#5a6168','FS 36118','C305 / H305','','71.097','HTK-_031','125','1723 / 4752','UA022'],
  ['RC245','Have Glass Grey','#676d72','FS 36170','','','','HTK-_058','','',''],
  ['RC246','F-15 Dark Grey (Mod Eagle)','#6b747d','FS 36176','','','71.273','HTK-_158','5','2036 / 4754','UA029'],
  ['RC247','Dark Gull Grey','#737a80','FS 36231','C317 / H317','','71.277','HTK-_044','140','1740 / 4755','UA033'],
  ['RC248','Aggressor Grey','#7f868d','FS 36251','','','71.274','HTK-_157','','','UA034'],
  ['RC249','Medium Grey','#828a91','FS 36270','C306 / H306','','71.275','HTK-_054','126','1725 / 4757','UA028'],
  ['RC250','Light Sea Grey','#8c949b','FS 36307','C324 / H324','','','HTK-_266','141','1726 / 4759','UA113'],
  ['RC251','Dark Ghost Grey','#8e979f','FS 36320','C307 / H307','','71.120','HTK-_035','128','1741 / 4761','UA027'],
  ['RC252','Light Ghost Grey','#9ea7af','FS 36375','C308 / H308','','70.615','HTK-_037','127','1728 / 4762','UA026'],
  ['RC253','Light Grey','#b5bcc2','FS 36495','C338 / H338','','71.276','HTK-_050','147','1732 / 4765','UA023'],
  ['RC254','Camouflage Grey','#c8cac6','FS 36622','C311 / H311','','71.296','HTK-_039','28','4766','UA021'],
  ['RC255','M-485 Light Grey','#9ca4ab','','','','71.298','','','','UA741'],
  ['RC256','M-485 Blue-Grey','#6a7a89','FS 35189','C367','','71.109','HTK-_218','','2055 / 4847','UA038'],
  ['RC257','Sea Blue','#314154','FS 35042','C71 / H55','XF-17','71.295','HTK-_006','','1718','UA044'],
  ['RC258','Dark Sea Blue','#2d3a4b','FS 35045','C365','','71.300','HTK-_001','181','1717 / 4686','UA047'],
  ['RC259','Dark Olive Drab 41','#4d513b','FS 33070','C38 / H78','XF-62','71.316','HTK-_004','','','UA005'],
  ['RC260','Medium Green 42','#4a5c45','','','','','HTK-_019','','',''],
  ['RC261','Neutral Grey 43','#6e7478','','C13 / H53','','71.051','HTK-_033','','','UA046'],
  ['RC262','US Interior Yellow Green','#889652','','','','','','','',''],
  ['RC263','Zinc Chromate Yellow','#c5a943','','C352','','71.107','','','4851',''],
  ['RC264','Bronze Green','#36463a','','','','','','','',''],
  ['RC265','RLM 02 RLM-Grau (1938)','#828775','','C60 / H70','XF-20','71.044','HTK-_023','240','2071 / 4770','UA504'],
  ['RC266','RLM 02 RLM-Grau (1941)','#787d6b','','','','','','','',''],
  ['RC267','RLM 04','#d9ad2b','','C113 / H413','','71.078','HTK-_066','154','2072 / 4771','UA140'],
  ['RC268','RLM 61','#57493e','','','','71.042','HTK-_168','','2075',''],
  ['RC269','RLM 62','#5d6b4d','','','','71.104','HTK-_169','','2076',''],
  ['RC270','RLM 63','#8e938a','','','','71.260','HTK-_167','','2077',''],
  ['RC271','RLM 65 (1938)','#7ea4b5','','','','','','65','',''],
  ['RC272','RLM 65 (1941)','#84a9b9','','C115 / H67','XF-23','71.255','HTK-_029','','2078 / 4778','UA503'],
  ['RC273','RLM 66 (1941)','#4c5156','','','','','','','',''],
  ['RC274','RLM 70','#3b463d','','C18 / H65','XF-27','71.021','HTK-_015','241','2080 / 4780','UA501'],
  ['RC275','RLM 71','#4a5642','','C17 / H64','','71.015','HTK-_017','242','2081 / 4781','UA502'],
  ['RC276','RLM 72','#415149','','','','71.263','HTK-_311','243','2082',''],
  ['RC277','RLM 73','#47574c','','','','71.256','HTK-_312','244','2083',''],
  ['RC278','RLM 74','#525a54','','C36 / H68','','71.258','HTK-_313','245','2084 / 4784','UA507'],
  ['RC279','RLM 75','#6e7377','','C37 / H69','','71.259','HTK-_007','246','2085 / 4785','UA508'],
  ['RC280','RLM 78 (1941)','#6fa0bb','','','','','','','',''],
  ['RC281','RLM 78 (1942)','#6496b2','','C118 / H418','','71.101','HTK-_314','248','2087','UA512'],
  ['RC282','RLM 79 (1941)','#b9824f','','','','','','','',''],
  ['RC283','RLM 79 (1942)','#a36f43','','C119 / H66','','71.278','HTK-_014','249','2088 / 4789','UA137'],
  ['RC284','RLM 80','#536045','','C120 / H420','','71.265','HTK-_053','','2089','UA138'],
  ['RC285','RAF Sky Grey','#9fa8a8','FS 26373','','','71.339','HTK-_302','','','UA036'],
  ['RC286','RAF Dark Green','#48543d','BS381C/241','C330 / H330','XF-81','71.324','HTK-_143','163','2060 / 4849','UA546'],
  ['RC287','RAF Dark Earth','#6e5c46','','C369 / H72','','71.323','HTK-_009','29','2054 / 4846','UA547'],
  ['RC288','RAF Ocean Grey','#6a757c','','C362','XF-82','71.273','HTK-_032','106','2057','UA093'],

  // ==================== PAGE 4 (RC289 - RC342, RC500 - RC508) ====================
  ['RC289','RAF Medium Sea Grey','#8a9398','BS381C/637','C335 / H335','XF-83','71.307','HTK-_034 / HTK-_141','165','2058','UA094'],
  ['RC290','RAF Sky','#a8b59b','FS 34424','C368','','71.321','HTK-_234','','2049 / 4840','UA550'],
  ['RC291','RAF Azure Blue','#7694b5','','C370','','71.108','HTK-_028','157','2048','UA098'],
  ['RC292','RAF Middle Stone','#aa9264','','C21 / H71','','71.031','HTK-_013','225','2052','UA097'],
  ['RC293','RAF Cockpit Grey-Green','#748272','','C364','XF-71','71.305','HTK-_025','78','2062 / 4850','UA551'],
  ['RC294','RAF Dark Slate Grey','#596256','','','','71.309','HTK-_202','224','2056',''],
  ['RC295','RAF Extra Dark Sea Grey','#4a535a','BS381C/640','C333 / H333','XF-54','71.110','HTK-_140','123','','UA109'],
  ['RC296','RAF Dark Sea Grey','#60696f','BS381C/638','C331 / H331','XF-77','71.405','HTK-_144','164','2059',''],
  ['RC297','RAF PRU Blue','#556c7e','BS381C/636','C72 / H56','XF-18','71.109','HTK-_207','230','2061',''],
  ['RC298','RAF Light Aircraft Grey','#a9afb0','BS381C/627','C332 / H332','','','HTK-_217','166','',''],
  ['RC299','RAF Camouflage (Barley) Grey','#959ea3','BS381C/626','C334 / H334','XF-80','','HTK-_142','167','','UA079'],
  ['RC300','RAF Dark Camouflage Grey','#6d767c','BS381C/629','','','','HTK-_214','','',''],
  ['RC301','RAF Camouflage Beige (Hemp)','#a99c80','BS381C/389','C336 / H336','XF-57','','HTK-_262','168','',''],
  ['RC302','IJN J3 Hai-Iro (Grey)','#979b93','','C35 / H61','','','','','',''],
  ['RC303','IJN J3 SP (Amber Grey)','#9d977e','','','','71.311','','','',''],
  ['RC304','IJN D1 Deep Green Black','#2c3c33','','C15 / H59','XF-11','71.325','','','',''],
  ['RC305','IJN D2 Green Black','#324438','','','','71.322','','','',''],
  ['RC306','IJN M3(M) Mitsubishi Interior Green','#5e7351','','C126','','','','','',''],
  ['RC307','IJN M3(N) Nakajima Interior Green','#6f7e58','','C127','','','','','',''],
  ['RC308','AE-9 / AII Light Grey','#a3a9a9','','','','71.414','HTK-_127','','',''],
  ['RC309','AII Protective (Green)','#4b5f41','','','','71.410','HTK-_128','','',''],
  ['RC310','AII Light Blue','#76a2bc','','','','71.317','HTK-_129','','',''],
  ['RC311','A-18f Light Blue','#7ca3b8','','','','71.413','','','',''],
  ['RC312','A-19f Green','#4e6143','','','','71.411','','','',''],
  ['RC313','AMT-1 Light Brown','#8c765a','','','','71.320','','','',''],
  ['RC314','A-21m Light Yellowish Brown','#9e8762','','','','71.415','HTK-_074','72','','UA039'],
  ['RC315','AMT-4 / A-24m Green','#516344','','','','71.301','HTK-_073','','',''],
  ['RC316','AMT-7 Light Blue','#6c9ab8','','','','71.318','HTK-_072','','',''],
  ['RC317','AMT-11 Blue Grey','#67747f','','','','71.304','HTK-_071','','',''],
  ['RC318','AMT-12 Dark Grey','#4a5157','','','','71.308','HTK-_070','','',''],
  ['RC319','A-14 Interior Steel Grey','#687279','','','','71.336','','5','',''],
  ['RC320','RLM 76 Version 1','#9fb2b8','','','','','','','',''],
  ['RC321','RLM 76 Version 2','#97aab2','','C117 / H417','','71.257','HTK-_038','247','2086 / 4786','UA509'],
  ['RC322','RLM 76 Late War Variation','#a4b3a6','','','','71.103','','','',''],
  ['RC323','RLM 81 Version 1','#5b5242','','C121 / H421','XF-51','71.264','HTK-_008','251','2090','UA510'],
  ['RC324','RLM 81 Version 2','#565b45','','C123 / H423','XF-74','71.011','HTK-_022','253','2091','UA132'],
  ['RC325','RLM 81 Version 3','#624e42','','','','','','','',''],
  ['RC326','RLM 82','#5b7142','','C122 / H422','','71.022','HTK-_020','252','2092','UA511'],
  ['RC327','RLM 83','#3f523a','','','','','','','',''],
  ['RC328','IJAAF #1 Hairyokushoku (Grey Green)','#979b8b','','C56 / H62','XF-12','71.326','','','',''],
  ['RC329','IJAAF #3 Hairanshoku (Grey Indigo)','#6c747a','','','','','','77','',''],
  ['RC330','IJAAF #7 Ohryoku Nana Go Shoku (Olive Brown)','#685b3f','','','','71.286','','','',''],
  ['RC331','IJAAF #21 Midori Iro (Green)','#4a5f3e','','','','','','','',''],
  ['RC332','IJAAF #27 Ao Midori Iro (Blue Green)','#3e5c52','','','','','','','',''],
  ['RC333','IJAAF #29 Ki Midori Iro (Yellow Green)','#778548','','','','','','','',''],
  ['RC334','IJAAF #30 Karekusa Iro (Dry Grass Colour)','#8d7e52','','','','','','','',''],
  ['RC335','IJAAF #31 Cha Kasshoku (Tea Colour)','#6a4c39','','','','','','','',''],
  ['RC336','MiG-25/MiG-31 Grey','#959ea3','','','','','','','',''],
  ['RC337','MiG-29 Light Grey','#8e989b','','','','','','','2133',''],
  ['RC338','MiG-29 Grey Green','#6b7a72','','','','71.340','','','2134',''],
  ['RC339','RLM 66 (1938)','#52585d','','C116 / H416','XF-24','71.055','HTK-_040','','2079 / 4779','UA133'],
  ['RC340','Kenttävihreä – Olive Green','#4b5a42','FS 34096','','','','HTK-_301','30','2027','UA142'],
  ['RC341','Schwarzgrau – Black Grey','#3a3e41','RAL 7021 (Modern RAL 840 HR)','','','','HTK-_224','','',''],
  ['RC342','Dark Green','#415241','FS 34064','','','','HTK-_232','','','UA119'],
  ['RC500','Flat Varnish','#c8ccd0','','C182 / H20','XF-86','70.520','HTK-XP07','49','2015 / 4636','LC27'],
  ['RC501','Satin Varnish','#d6dadf','','C181','','70.522','HTK-XP08','135','2016 / 4637','LC77'],
  ['RC502','Gloss Varnish','#e6eaef','','C46 / H30','X-22','70.510','HTK-XP09','35','2017 / 4638','LC73'],
  ['RC503','Clear Red','#c62426','','C47 / H90','X-27','','','','4630',''],
  ['RC504','Clear Blue','#1e62a8','','C50 / H93','X-23','','','','4658',''],
  ['RC505','Clear Green','#278b4a','','C138 / H94','X-25','','','','4668',''],
  ['RC506','Clear Orange','#db6e1f','','C49 / H92','X-26','','','','4625',''],
  ['RC507','Clear Yellow','#e6be1f','','C48 / H91','X-24','','','','',''],
  ['RC508','Clear Smoke','#575b60','','C101 / H95','X-19','','','','','']
];

// Mapping of Revell Email Color (Enamel) equivalents onto the 251 AK Real Colors rows
const REVELL_BY_AK = {
  RC001: '08 / 302', // RAL 9005 Matt / Silk Matt Black
  RC002: '05',       // RAL 9001 Cream / Matt White
  RC004: '05',       // Flat White
  RC005: '31',       // Signal / Fiery Red
  RC006: '36 / 330', // RAL 3000 Red
  RC007: '12',       // Yellow
  RC008: '15',       // Maize / Matt Yellow
  RC009: '30',       // RAL 2004 Orange
  RC010: '52',       // RAL 5005 Pure Blue
  RC015: '91',       // Steel / Gun Metal Metallic
  RC016: '88',       // Ochre
  RC020: '99',       // Aluminium Metallic
  RC022: '09',       // Rubber Black / Anthracite
  RC026: '46',       // Olive Drab / NATO Olive
  RC046: '314',      // RAL 1001 Ivory / Beige Silk Matt
  RC047: '361',      // RAL 6003 Olive Green
  RC052: '45',       // RAL 7003 Grey / Light Olive
  RC054: '67',       // RAL 7009 Greenish Grey
  RC057: '09 / 78',  // RAL 7021 Anthracite / Tank Grey
  RC060: '16',       // RAL 7028 Sandy Yellow / Dunkelgelb
  RC067: '37',       // Reddish Brown
  RC068: '37',       // Rotbraun / Reddish Brown
  RC080: '65',       // RAL 6031 NATO Green / Bronze Green
  RC081: '84',       // RAL 8027 NATO Brown / Leather Brown
  RC082: '06',       // RAL 9021 Tar Black
  RC086: '42',       // RAL 6014 Gelboliv / Olive Yellow
  RC087: '42',       // RAL 6014 Gelboliv Late
  RC207: '25',       // Luminous Orange
  RC210: '374',      // RAL 7001 Silver Grey
  RC211: '67',       // RAL 7009 Greenish Grey
  RC212: '77 / 378', // RAL 7012 Basalt / Dust Grey
  RC213: '75',       // RAL 7030 Stone Grey
  RC214: '371',      // RAL 7035 Light Grey
  RC219: '362',      // RAL 6013 Greyish Green
  RC243: '78',       // Dark / Tank Grey
  RC249: '43',       // FS 36270 Medium Grey USAF
  RC253: '76',       // Light Grey USAF
  RC265: '45',       // RLM 02 Light Olive
  RC267: '15',       // RLM 04 Yellow
  RC272: '49',       // RLM 65 Light Blue
  RC274: '40',       // RLM 70 Black Green
  RC275: '39',       // RLM 71 Dark Green
  RC286: '68',       // RAF Dark Green
  RC287: '82',       // RAF Dark Earth
  RC288: '47',       // RAF Ocean Grey / Mouse Grey
  RC289: '43',       // RAF Medium Sea Grey
  RC290: '59',       // RAF Sky
  RC295: '77',       // RAF Extra Dark Sea Grey / Dust Grey
  RC296: '57',       // RAF Dark Sea Grey / Grey
  RC321: '76',       // RLM 76 Light Grey
  RC500: '02',       // Clear Matt Varnish
  RC502: '01',       // Clear Gloss Varnish
  RC503: '731',      // Clear Red
  RC504: '752',      // Clear Blue
  RC506: '730'       // Clear Orange
};

// Additional Revell Email Color (Enamel) shades to complete the ENTIRE Revell Enamel catalog (01-99, 301-382, 730-752)
// Format: [akOrId, name, hex, standard, mrHobby, tamiya, vallejo, hataka, humbrol, modelMaster, lifecolor, revell]
const REVELL_EXTRA_CATALOG = [
  ['REV-04','Revell 04 White Gloss','#f8f8f6','RAL 9010','C1 / H1','X-2','70.951','','22','1745 / 4696','LC01','04'],
  ['REV-07','Revell 07 Black Gloss','#111214','RAL 9005','C2 / H2','X-1','70.950','','21','1747 / 4767','LC02','07'],
  ['REV-17','Revell 17 Africa Brown Matt','#8f6e4b','','C44 / H79','XF-59','71.028','','17','','UA085','17'],
  ['REV-34','Revell 34 Ferrari Red Gloss','#c81d25','','C3 / H3','X-7','70.909','','220','1503 / 4630','LC06','34'],
  ['REV-35','Revell 35 Flesh Matt','#dfae8c','','C51 / H44','XF-15','70.955','','61 / 148','1516 / 4603','LC32','35'],
  ['REV-48','Revell 48 Sea Green Matt','#3b5a4d','RAL 6028','H302','XF-26','71.010','','149','1764','UA008','48'],
  ['REV-50','Revell 50 Light Blue Gloss','#2f82c4','RAL 5012','C34 / H25','X-14','70.961','','47','1510','LC09','50'],
  ['REV-51','Revell 51 Ultramarine Blue Gloss','#1d3a7a','RAL 5002','C65 / H35','X-4','70.839','','14','1511 / 4658','LC10','51'],
  ['REV-54','Revell 54 Night Blue Gloss','#1b2542','RAL 5022','C5 / H5','X-3','70.899','','15','1717','UA047','54'],
  ['REV-55','Revell 55 Light Green Matt','#7db4a6','RAL 6027','','XF-21','71.009','','23','','UA060','55'],
  ['REV-56','Revell 56 Blue Matt','#3d5a73','RAL 5000','C72 / H56','XF-18','71.005','','96 / 144','1720 / 4744','UA045','56'],
  ['REV-61','Revell 61 Emerald Green Gloss','#1b6e42','RAL 6029','C6 / H6','X-5','70.838','','2','1524','LC07','61'],
  ['REV-62','Revell 62 Moss Green Gloss','#244c38','RAL 6005','C66','X-28','70.891','','3','1710','','62'],
  ['REV-66','Revell 66 Olive Grey Matt','#555b52','RAL 7010','H304','XF-62','71.043','','155','1711','UA523','66'],
  ['REV-69','Revell 69 Granite Grey Matt','#3c4649','RAL 7026','C333 / H333','XF-24','71.052','','123 / 67','1723','UA109','69'],
  ['REV-79','Revell 79 Greyish Blue Matt','#58656e','RAL 7031','C331 / H331','XF-53','71.048','','145 / 164','1721','UA038','79'],
  ['REV-80','Revell 80 Mud Brown Gloss','#7a5430','RAL 8003','C42 / H84','X-9','70.983','','110 / 26','1701','','80'],
  ['REV-83','Revell 83 Rust Matt','#7e442c','','C43 / H47','XF-64','71.080','','113','1785 / 4675','UA703','83'],
  ['REV-85','Revell 85 Brown Matt','#9a6234','RAL 8023','C41','XF-52','71.032','','62 / 110','1742','','85'],
  ['REV-86','Revell 86 Khaki Matt','#6e6246','','C55 / H81','XF-49','71.023','','26','1702 / 4708','UA016','86'],
  ['REV-87','Revell 87 Earth Brown Matt','#685f52','RAL 7006','C22 / H72','XF-52','71.029','','29','1701 / 4707','UA547','87'],
  ['REV-89','Revell 89 Beige Matt','#9c8f78','RAL 1019','C313','XF-57','71.075','','103 / 121','1706','UA019','89'],
  ['REV-90','Revell 90 Silver Metallic','#c8cdd1','','C8 / H8','X-11','71.063','','11','1780 / 4678','LC24','90'],
  ['REV-92','Revell 92 Brass Metallic','#b59442','','C9 / H9','X-31','70.801','','54','1782 / 4672','','92'],
  ['REV-93','Revell 93 Copper Metallic','#b56942','','C10 / H10','XF-6','71.068','','12','1751 / 4674','','93'],
  ['REV-94','Revell 94 Gold Metallic','#cfa73e','','C9 / H9','X-12','71.066','','16','1744 / 4671','','94'],
  ['REV-95','Revell 95 Bronze Metallic','#8c6c3b','','C10','X-33','70.998','','55','1782','','95'],
  ['REV-301','Revell 301 White Silk Matt','#f2f2ee','RAL 9010','C316 / H316','X-2','70.951','','130','1745 / 4696','LC52','301'],
  ['REV-310','Revell 310 Lufthansa Yellow Silk Matt','#eab314','RAL 1028','C58 / H24','X-8','70.952','','69 / 154','1514','LC04','310'],
  ['REV-312','Revell 312 Luminous Yellow Silk Matt','#e8e629','RAL 1026','C172','','70.730','','209','','','312'],
  ['REV-331','Revell 331 Purple Red Silk Matt','#6d232b','RAL 3004','C81 / H43','X-7','70.926','','73','','','331'],
  ['REV-332','Revell 332 Luminous Red Silk Matt','#f03c26','RAL 3026','C171','','70.733','','209','','','332'],
  ['REV-350','Revell 350 Lufthansa Blue Silk Matt','#1d3052','RAL 5013','C326 / H326','X-3','71.091','','104','1717','','350'],
  ['REV-360','Revell 360 Fern Green Silk Matt','#556b38','RAL 6025','H312','XF-5','71.012','','101','','','360'],
  ['REV-363','Revell 363 Dark Green Silk Matt','#384639','RAL 6020','C309 / H309','XF-61','71.016','','116 / 163','1710 / 4726','UA001','363'],
  ['REV-364','Revell 364 Leaf Green Silk Matt','#39683c','RAL 6001','C64','XF-5','71.094','','101 / 131','1712','UA115','364'],
  ['REV-365','Revell 365 Patina Green Silk Matt','#3c6d5c','RAL 6000','','XF-26','71.092','','76','','','365'],
  ['REV-381','Revell 381 Brown Silk Matt','#785948','RAL 8025','C43','XF-64','71.038','','186 / 98','1701','','381'],
  ['REV-382','Revell 382 Wood Brown Silk Matt','#966639','RAL 8001','C44 / H37','XF-59','71.077','','62 / 110','1735 / 4673','UA081','382']
];

// Curated scale-modeling mixing formulas to simulate FS, RAL, RLM, and historical colors
// Keyed by AK code (e.g. 'RC265') or standard/RLM code
const MIX_FORMULAS = {
  // === RLM LUFTWAFFE ===
  RC265: [
    'Tamiya: XF-22 (1 parte) + XF-49 (1 parte) — oppure XF-22 (50%) + XF-2 (25%) + XF-49 (25%)',
    'Revell Enamel: 45 Light Olive (70%) + 362 Greyish Green (30%)',
    'Humbrol: 31 (60%) + 90 (40%) (alternativa al diretto 240)'
  ],
  RC266: [
    'Tamiya: XF-22 (60%) + XF-49 (30%) + XF-2 (10%)',
    'Revell Enamel: 45 (75%) + 42 (25%)'
  ],
  RC267: [
    'Tamiya: XF-3 Flat Yellow (80%) + XF-6 (20%) oppure X-8 (85%) + X-6 (15%)',
    'Revell Enamel: 15 Matt Yellow (90%) + 30 Orange (10%)'
  ],
  RC268: [
    'Tamiya: XF-64 Red Brown (60%) + XF-1 Flat Black (20%) + XF-52 Flat Earth (20%)',
    'Humbrol: 29 Dark Earth (70%) + 33 Black (30%)'
  ],
  RC269: [
    'Tamiya: XF-58 Olive Green (50%) + XF-5 Flat Green (30%) + XF-2 White (20%)',
    'Humbrol: 117 US Light Green (70%) + 80 Grass Green (30%)'
  ],
  RC270: [
    'Tamiya: XF-19 Sky Grey (60%) + XF-22 RLM Grey (40%)',
    'Revell Enamel: 75 Stone Grey (70%) + 05 White (30%)'
  ],
  RC271: [
    'Tamiya: XF-23 Light Blue (65%) + XF-2 Flat White (35%)',
    'Revell Enamel: 49 Light Blue (80%) + 05 White (20%)'
  ],
  RC272: [
    'Tamiya: XF-23 Light Blue (70%) + XF-2 White (20%) + XF-19 Sky Grey (10%)',
    'Humbrol: 65 Aircraft Blue (85%) + 34 White (15%)'
  ],
  RC273: [
    'Tamiya: XF-63 German Grey (75%) + XF-1 Flat Black (25%)',
    'Revell Enamel: 78 Tank Grey (80%) + 09 Anthracite (20%)',
    'Humbrol: 67 Tank Grey (85%) + 33 Black (15%)'
  ],
  RC274: [
    'Tamiya: XF-27 Black Green (85%) + XF-1 Flat Black (15%)',
    'Revell Enamel: 40 Black Green (puro) oppure 39 (70%) + 08 Black (30%)'
  ],
  RC275: [
    'Tamiya: XF-61 Dark Green (70%) + XF-62 Olive Drab (30%)',
    'Revell Enamel: 39 Dark Green (85%) + 46 NATO Olive (15%)'
  ],
  RC276: [
    'Tamiya: XF-27 Black Green (60%) + XF-24 Dark Grey (40%)',
    'Revell Enamel: 40 Black Green (60%) + 77 Dust Grey (40%)'
  ],
  RC277: [
    'Tamiya: XF-61 Dark Green (50%) + XF-24 Dark Grey (35%) + XF-2 White (15%)',
    'Revell Enamel: 48 Sea Green (70%) + 77 Dust Grey (30%)'
  ],
  RC278: [
    'Tamiya: XF-24 Dark Grey (3 parti) + XF-27 Black Green (2 parti)',
    'Revell Enamel: 69 Granite Grey (65%) + 40 Black Green (35%)'
  ],
  RC279: [
    'Tamiya: XF-24 Dark Grey (5 parti) + XF-50 Field Blue (1 parte) + XF-2 White (1 parte)',
    'Revell Enamel: 47 Mouse Grey (70%) + 79 Greyish Blue (30%)'
  ],
  RC280: [
    'Tamiya: XF-23 Light Blue (50%) + XF-2 White (35%) + XF-8 Flat Blue (15%)',
    'Revell Enamel: 49 Light Blue (65%) + 56 Blue (20%) + 05 White (15%)'
  ],
  RC281: [
    'Tamiya: XF-23 Light Blue (60%) + XF-8 Flat Blue (15%) + XF-2 White (25%)',
    'Revell Enamel: 49 Light Blue (75%) + 56 Blue (25%)'
  ],
  RC282: [
    'Tamiya: XF-59 Desert Yellow (60%) + XF-64 Red Brown (25%) + XF-3 Yellow (15%)',
    'Revell Enamel: 17 Africa Brown (70%) + 16 Sandy Yellow (30%)'
  ],
  RC283: [
    'Tamiya: XF-59 Desert Yellow (3 parti) + XF-64 Red Brown (1 parte)',
    'Revell Enamel: 17 Africa Brown (60%) + 85 Brown (40%)'
  ],
  RC284: [
    'Tamiya: XF-58 Olive Green (65%) + XF-62 Olive Drab (35%)',
    'Revell Enamel: 361 Olive Green (70%) + 46 NATO Olive (30%)'
  ],
  RC320: [
    'Tamiya: XF-2 White (7 parti) + XF-23 Light Blue (2 parti) + XF-66 Light Grey (1 parte)',
    'Revell Enamel: 76 Light Grey (75%) + 49 Light Blue (25%)'
  ],
  RC321: [
    'Tamiya: XF-2 White (7 parti) + XF-23 Light Blue (2 parti) + XF-66 Light Grey (1 parte)',
    'Revell Enamel: 76 Light Grey (80%) + 49 Light Blue (20%)'
  ],
  RC322: [
    'Tamiya: XF-21 Sky (50%) + XF-2 White (30%) + XF-19 Sky Grey (20%)',
    'Revell Enamel: 59 Sky (60%) + 76 Light Grey (40%)'
  ],
  RC323: [
    'Tamiya: XF-51 Khaki Drab (2 parti) + XF-64 Red Brown (1 parte)',
    'Revell Enamel: 46 NATO Olive (50%) + 84 Leather Brown (50%)'
  ],
  RC324: [
    'Tamiya: XF-62 Olive Drab (60%) + XF-51 Khaki Drab (40%)',
    'Revell Enamel: 46 NATO Olive (70%) + 39 Dark Green (30%)'
  ],
  RC326: [
    'Tamiya: XF-5 Flat Green (50%) + XF-2 White (25%) + XF-3 Yellow (25%) — oppure XF-5 (1) + XF-65 (1)',
    'Revell Enamel: 360 Fern Green (70%) + 45 Light Olive (30%)'
  ],
  RC327: [
    'Tamiya: XF-61 Dark Green (75%) + XF-27 Black Green (25%)',
    'Revell Enamel: 39 Dark Green (60%) + 40 Black Green (40%)'
  ],
  RC339: [
    'Tamiya: XF-24 Dark Grey (70%) + XF-63 German Grey (30%)',
    'Revell Enamel: 78 Tank Grey (85%) + 09 Anthracite (15%)'
  ],

  // === RAL WEHRMACHT / BUNDESWEHR / MODERN ===
  RC047: [
    'Tamiya: XF-58 Olive Green (60%) + XF-60 Dark Yellow (25%) + XF-2 White (15%)',
    'Humbrol: 86 Light Olive (70%) + 155 Olive Drab (30%)'
  ],
  RC053: [
    'Tamiya: XF-49 Khaki (60%) + XF-60 Dark Yellow (40%)',
    'Revell Enamel: 86 Khaki (70%) + 16 Sandy Yellow (30%)'
  ],
  RC055: [
    'Tamiya: XF-63 German Grey (70%) + XF-50 Field Blue (30%)',
    'Revell Enamel: 78 Tank Grey (75%) + 56 Blue (25%)'
  ],
  RC057: [
    'Tamiya: XF-63 German Grey (85%) + XF-2 White (15%) (effetto scala)',
    'Revell Enamel: 78 Tank Grey (70%) + 09 Anthracite (30%)'
  ],
  RC060: [
    'Tamiya: XF-60 Dark Yellow (75%) + XF-2 White (25%) (oppure XF-60 + XF-57 Buff 70/30)',
    'Humbrol: 93 Desert Yellow (60%) + 83 Ochre (40%)',
    'Revell Enamel: 16 Sandy Yellow (80%) + 89 Beige (20%)'
  ],
  RC063: [
    'Tamiya: XF-59 Desert Yellow (50%) + XF-60 Dark Yellow (30%) + XF-52 Flat Earth (20%)',
    'Revell Enamel: 88 Ochre Brown (60%) + 16 Sandy Yellow (40%)'
  ],
  RC068: [
    'Tamiya: XF-64 Red Brown (70%) + XF-9 Hull Red (30%)',
    'Revell Enamel: 37 Reddish Brown (80%) + 84 Leather Brown (20%)'
  ],
  RC080: [
    'Tamiya: XF-67 NATO Green (puro) oppure XF-58 (60%) + XF-65 (40%)',
    'Humbrol: 117 (60%) + 116 (40%)'
  ],
  RC081: [
    'Tamiya: XF-68 NATO Brown (puro) oppure XF-64 (70%) + XF-10 (30%)',
    'Humbrol: 186 Brown (75%) + 29 Dark Earth (25%)'
  ],
  RC082: [
    'Tamiya: XF-69 NATO Black (puro) oppure XF-1 Black (80%) + XF-63 (20%)',
    'Humbrol: 33 Black (80%) + 67 Tank Grey (20%)'
  ],

  // === FEDERAL STANDARD (FS 595) ===
  RC026: [
    'Tamiya: XF-62 Olive Drab (75%) + XF-49 Khaki (25%)',
    'Revell Enamel: 46 NATO Olive (80%) + 66 Olive Grey (20%)'
  ],
  RC027: [
    'Tamiya: XF-61 Dark Green (60%) + XF-65 Field Grey (40%)',
    'Revell Enamel: 363 Dark Green (80%) + 68 Dark Green (20%)'
  ],
  RC028: [
    'Tamiya: XF-5 Flat Green (50%) + XF-4 Yellow Green (35%) + XF-2 White (15%)',
    'Revell Enamel: 45 Light Olive (60%) + 360 Fern Green (40%)',
    'Humbrol: 158 Interior Green (puro) oppure 151 (80%) + 81 (20%)'
  ],
  RC220: [
    'Tamiya: XF-19 Sky Grey (60%) + XF-2 White (40%)',
    'Revell Enamel: 371 Light Grey (70%) + 76 Light Grey (30%)'
  ],
  RC225: [
    'Tamiya: XF-52 Flat Earth (65%) + XF-59 Desert Yellow (35%)',
    'Revell Enamel: 87 Earth Brown (65%) + 17 Africa Brown (35%)'
  ],
  RC226: [
    'Tamiya: XF-59 Desert Yellow (50%) + XF-57 Buff (50%)',
    'Revell Enamel: 89 Beige (70%) + 16 Sandy Yellow (30%)'
  ],
  RC230: [
    'Tamiya: XF-26 Deep Green (70%) + XF-61 Dark Green (30%)',
    'Revell Enamel: 48 Sea Green (65%) + 68 Dark Green (35%)'
  ],
  RC235: [
    'Tamiya: XF-18 Medium Blue (60%) + XF-2 White (25%) + XF-66 Light Grey (15%)',
    'Revell Enamel: 56 Blue (60%) + 79 Greyish Blue (40%)'
  ],
  RC237: [
    'Tamiya: XF-66 Light Grey (65%) + XF-18 Medium Blue (20%) + XF-2 White (15%)',
    'Revell Enamel: 79 Greyish Blue (70%) + 43 Medium Grey (30%)'
  ],
  RC243: [
    'Tamiya: XF-24 Dark Grey (70%) + XF-63 German Grey (30%)',
    'Revell Enamel: 78 Tank Grey (85%) + 77 Dust Grey (15%)'
  ],
  RC244: [
    'Tamiya: XF-24 Dark Grey (60%) + XF-53 Neutral Grey (40%)',
    'Revell Enamel: 77 Dust Grey (70%) + 79 Greyish Blue (30%)'
  ],
  RC247: [
    'Tamiya: XF-54 Dark Sea Grey (75%) + XF-2 White (25%)',
    'Revell Enamel: 57 Grey (70%) + 43 Medium Grey (30%)'
  ],
  RC249: [
    'Tamiya: XF-53 Neutral Grey (70%) + XF-2 White (30%)',
    'Revell Enamel: 43 Medium Grey (puro) oppure 57 (60%) + 76 (40%)'
  ],
  RC251: [
    'Tamiya: XF-66 Light Grey (55%) + XF-2 White (35%) + XF-18 Medium Blue (10%)',
    'Revell Enamel: 43 Medium Grey (50%) + 76 Light Grey (50%)'
  ],
  RC252: [
    'Tamiya: XF-19 Sky Grey (55%) + XF-2 White (40%) + XF-23 Light Blue (5%)',
    'Revell Enamel: 76 Light Grey (75%) + 371 Light Grey (25%)'
  ],
  RC254: [
    'Tamiya: XF-2 White (80%) + XF-19 Sky Grey (15%) + XF-57 Buff (5%)',
    'Revell Enamel: 371 Light Grey (60%) + 05 White (40%)'
  ],
  RC257: [
    'Tamiya: XF-17 Sea Blue (80%) + XF-8 Flat Blue (20%)',
    'Revell Enamel: 54 Night Blue (60%) + 56 Blue (40%)'
  ],
  RC259: [
    'Tamiya: XF-62 Olive Drab (80%) + XF-58 Olive Green (20%)',
    'Revell Enamel: 46 NATO Olive (85%) + 68 Dark Green (15%)'
  ],
  RC263: [
    'Tamiya: XF-4 Yellow Green (70%) + XF-3 Flat Yellow (30%)',
    'Revell Enamel: 15 Yellow (70%) + 45 Light Olive (30%)',
    'Humbrol: 81 Pale Yellow (75%) + 151 Interior Green (25%)'
  ],
  RC286: [
    'Tamiya: XF-81 RAF Dark Green 2 (puro) oppure XF-61 (70%) + XF-58 (30%)',
    'Revell Enamel: 68 Dark Green (puro)'
  ],
  RC287: [
    'Tamiya: XF-52 Flat Earth (60%) + XF-64 Red Brown (25%) + XF-59 (15%)',
    'Revell Enamel: 82 Dark Earth (puro)'
  ],
  RC288: [
    'Tamiya: XF-82 RAF Ocean Grey 2 (puro) oppure XF-54 (60%) + XF-18 (20%) + XF-2 (20%)',
    'Revell Enamel: 47 Mouse Grey (70%) + 79 Greyish Blue (30%)'
  ],
  RC290: [
    'Tamiya: XF-21 Sky (puro) oppure XF-21 (80%) + XF-2 White (20%)',
    'Revell Enamel: 59 Sky (puro)'
  ]
};

// Optional extra FS cross-references for iconic RLM / RAF colors that didn't have FS printed in the PDF
const EXTRA_FS_BY_AK = {
  RC265: 'FS 34226', // RLM 02
  RC267: 'FS 33538', // RLM 04
  RC272: 'FS 35352', // RLM 65
  RC273: 'FS 36081', // RLM 66
  RC274: 'FS 34052', // RLM 70
  RC275: 'FS 34079', // RLM 71
  RC278: 'FS 36081', // RLM 74
  RC279: 'FS 36122', // RLM 75
  RC281: 'FS 35414', // RLM 78
  RC283: 'FS 30219', // RLM 79
  RC284: 'FS 34096', // RLM 80
  RC286: 'FS 34079', // RAF Dark Green
  RC287: 'FS 30118', // RAF Dark Earth
  RC288: 'FS 36152', // RAF Ocean Grey
  RC289: 'FS 36270', // RAF Medium Sea Grey
  RC321: 'FS 36473', // RLM 76
  RC323: 'FS 30118', // RLM 81
  RC326: 'FS 34096', // RLM 82
  RC339: 'FS 36081'  // RLM 66 (1938)
};

function extractStandardParts(name, stdStr, akCode) {
  const s = String(stdStr || '');
  const n = String(name || '');

  const fsMatch = s.match(/FS\s*\d{5}/i);
  const fs = fsMatch ? fsMatch[0].toUpperCase().replace(/\s+/, ' ') : (EXTRA_FS_BY_AK[akCode] || '');

  const ralMatch = s.match(/RAL\s*\d{4}(?:-F9)?/i);
  const ral = ralMatch ? ralMatch[0].toUpperCase().replace(/\s+/, ' ') : '';

  const rlmMatch = n.match(/RLM\s*\d{2}/i) || s.match(/RLM\s*\d{2}/i);
  const rlm = rlmMatch ? rlmMatch[0].toUpperCase().replace(/\s+/, ' ') : '';

  const combinedStd = [s, (!fsMatch && fs) ? fs : '', rlm].filter(Boolean).join(' / ');
  return { fs, ral, rlm, combinedStd };
}

// Official Mr. Paint (MRP) acrylic lacquer equivalents mapped onto AK Real Colors / FS / RAL / RLM / RAF
const MRP_BY_AK = {
  // Basic, Metallics & Clears
  RC001: 'MRP-005', // Basic Black / Flat Black
  RC004: 'MRP-004', // Basic White / Flat White
  RC005: 'MRP-006', // Signal Red / Basic Red
  RC006: 'MRP-006', // Red
  RC007: 'MRP-007', // Yellow
  RC009: 'MRP-010', // Orange
  RC010: 'MRP-011', // Blue
  RC012: 'MRP-012', // Green
  RC015: 'MRP-008', // Gun Metal / Metallic Dark Iron
  RC020: 'MRP-009', // White Aluminium (Metallic)
  RC022: 'MRP-173', // Tyre / Rubber Black
  RC500: 'MRP-127', // Super Clear Matt Varnish
  RC501: 'MRP-126', // Super Clear Semi-Matt Varnish
  RC502: 'MRP-048', // Super Clear Gloss Varnish
  RC503: 'MRP-074', // Clear Red
  RC504: 'MRP-075', // Clear Blue
  RC505: 'MRP-076', // Clear Green
  RC506: 'MRP-073', // Clear Orange
  RC507: 'MRP-072', // Clear Yellow
  RC508: 'MRP-130', // Clear Smoke

  // German WWII Armor (RAL) & Modern NATO
  RC046: 'MRP-033', // RAL 1001 Elfenbein / Ivory
  RC047: 'MRP-035', // RAL 6003 Olivgrün
  RC057: 'MRP-034', // RAL 7021 Dunkelgrau / Tank Grey
  RC060: 'MRP-037', // RAL 7028 Dunkelgelb
  RC061: 'MRP-037', // RAL 7028 Dunkelgelb 1944
  RC068: 'MRP-036', // RAL 8017 Rotbraun
  RC080: 'MRP-078', // RAL 6031 NATO Green
  RC081: 'MRP-079', // RAL 8027 NATO Brown
  RC082: 'MRP-077', // RAL 9021 NATO Black
  RC086: 'MRP-080', // RAL 6014 Gelboliv
  RC087: 'MRP-080', // RAL 6014 Gelboliv Late
  RC214: 'MRP-044', // RAL 7035 Light Grey

  // US Aviation, Navy & Armor (Federal Standard)
  RC023: 'MRP-138', // Olive Drab No.9 / 41
  RC026: 'MRP-234', // FS 34087 Olive Drab
  RC027: 'MRP-104', // FS 34079 Forest Green
  RC028: 'MRP-131', // FS 34151 Interior Green
  RC083: 'MRP-105', // FS 34102 Medium Green
  RC220: 'MRP-098', // FS 16440 Light Gull Grey
  RC221: 'MRP-099', // FS 16473 ADC Grey
  RC222: 'MRP-135', // FS 17875 Insignia White
  RC225: 'MRP-103', // FS 30219 Dark Tan
  RC226: 'MRP-140', // FS 33531 Sand
  RC227: 'MRP-141', // FS 33613 Radome Tan
  RC230: 'MRP-106', // FS 34092 Euro I Dark Green
  RC235: 'MRP-136', // FS 35164 Intermediate Blue
  RC237: 'MRP-096', // FS 35237 Medium Grey
  RC239: 'MRP-095', // FS 35450 Air Superiority Blue
  RC243: 'MRP-041', // FS 36081 Engine / Dark Grey
  RC244: 'MRP-040', // FS 36118 Gunship Grey
  RC245: 'MRP-280', // FS 36170 Have Glass Grey
  RC246: 'MRP-094', // FS 36176 Mod Eagle Dark Grey
  RC247: 'MRP-093', // FS 36231 Dark Gull Grey
  RC249: 'MRP-039', // FS 36270 Medium Grey
  RC251: 'MRP-097', // FS 36320 Dark Ghost Grey
  RC252: 'MRP-038', // FS 36375 Light Ghost Grey
  RC253: 'MRP-100', // FS 36495 Light Grey
  RC254: 'MRP-102', // FS 36622 Camouflage Grey
  RC257: 'MRP-137', // FS 35042 Sea Blue
  RC258: 'MRP-137', // FS 35045 Dark Sea Blue
  RC259: 'MRP-138', // FS 33070 Dark Olive Drab 41
  RC261: 'MRP-139', // Neutral Grey 43
  RC263: 'MRP-129', // Zinc Chromate Yellow

  // Luftwaffe RLM
  RC265: 'MRP-050', // RLM 02 Grau (1938)
  RC266: 'MRP-050', // RLM 02 Grau (1941)
  RC267: 'MRP-051', // RLM 04 Gelb
  RC268: 'MRP-054', // RLM 61 Dunkelbraun
  RC269: 'MRP-055', // RLM 62 Grün
  RC270: 'MRP-056', // RLM 63 Lichtgrau
  RC271: 'MRP-058', // RLM 65 (1938)
  RC272: 'MRP-058', // RLM 65 (1941)
  RC273: 'MRP-059', // RLM 66 Schwarzgrau
  RC274: 'MRP-060', // RLM 70 Schwarzgrün
  RC275: 'MRP-061', // RLM 71 Dunkelgrün
  RC276: 'MRP-062', // RLM 72 Grün
  RC277: 'MRP-063', // RLM 73 Grün
  RC278: 'MRP-064', // RLM 74 Graugrün
  RC279: 'MRP-065', // RLM 75 Grauviolett
  RC280: 'MRP-067', // RLM 78 (1941)
  RC281: 'MRP-067', // RLM 78 (1942)
  RC282: 'MRP-068', // RLM 79 (1941)
  RC283: 'MRP-068', // RLM 79 (1942)
  RC284: 'MRP-069', // RLM 80 Olivgrün
  RC320: 'MRP-066', // RLM 76 Version 1
  RC321: 'MRP-066', // RLM 76 Version 2
  RC322: 'MRP-261', // RLM 76 Late War
  RC323: 'MRP-070', // RLM 81 Braunviolett
  RC324: 'MRP-070', // RLM 81 Version 2
  RC326: 'MRP-071', // RLM 82 Hellgrün
  RC327: 'MRP-072', // RLM 83 Dunkelgrün
  RC339: 'MRP-059', // RLM 66 (1938)

  // Royal Air Force (RAF)
  RC286: 'MRP-110', // RAF Dark Green
  RC287: 'MRP-108', // RAF Dark Earth
  RC288: 'MRP-115', // RAF Ocean Grey
  RC289: 'MRP-112', // RAF Medium Sea Grey
  RC290: 'MRP-118', // RAF Sky
  RC291: 'MRP-120', // RAF Azure Blue
  RC292: 'MRP-119', // RAF Middle Stone
  RC293: 'MRP-111', // RAF Interior Grey-Green
  RC294: 'MRP-109', // RAF Dark Slate Grey
  RC295: 'MRP-114', // RAF Extra Dark Sea Grey
  RC296: 'MRP-113', // RAF Dark Sea Grey
  RC297: 'MRP-117', // RAF PRU Blue
  RC298: 'MRP-122', // RAF Light Aircraft Grey
  RC299: 'MRP-121', // RAF Barley Grey

  // Soviet / Russian
  RC073: 'MRP-025', // Soviet 4BO Protective Green
  RC206: 'MRP-001', // Russian Cockpit Turquoise
  RC315: 'MRP-028', // AMT-4 Green
  RC316: 'MRP-029', // AMT-7 Light Blue
  RC317: 'MRP-030', // AMT-11 Blue Grey
  RC318: 'MRP-031'  // AMT-12 Dark Grey
};

const AK_COLORS = RAW_COLOR_DATA.map(row => {
  const mm = window.splitModelMaster(row[9]);
  const stdParts = extractStandardParts(row[1], row[3], row[0]);
  return {
    ak: row[0],
    name: row[1],
    hex: row[2],
    standard: stdParts.combinedStd || row[3],
    fs: stdParts.fs,
    ral: stdParts.ral,
    rlm: stdParts.rlm,
    mrHobby: row[4],
    mrPaint: MRP_BY_AK[row[0]] || '',
    tamiya: row[5],
    vallejo: row[6],
    hataka: row[7],
    humbrol: row[8],
    revell: REVELL_BY_AK[row[0]] || '',
    modelMaster: row[9],
    modelMasterEnamel: mm.enamel,
    modelMasterAcryl: mm.acryl,
    lifecolor: row[10],
    mixes: MIX_FORMULAS[row[0]] || []
  };
});

const REVELL_EXTRA_MAPPED = REVELL_EXTRA_CATALOG.map(row => {
  const mm = window.splitModelMaster(row[9]);
  const stdParts = extractStandardParts(row[1], row[3], '');
  return {
    ak: '',
    name: row[1],
    hex: row[2],
    standard: row[3],
    fs: stdParts.fs,
    ral: stdParts.ral,
    rlm: stdParts.rlm,
    mrHobby: row[4],
    mrPaint: '',
    tamiya: row[5],
    vallejo: row[6],
    hataka: row[7],
    humbrol: row[8],
    revell: row[11],
    modelMaster: row[9],
    modelMasterEnamel: mm.enamel,
    modelMasterAcryl: mm.acryl,
    lifecolor: row[10],
    mixes: []
  };
});

window.COLOR_DB = [...AK_COLORS, ...REVELL_EXTRA_MAPPED];
