# CRM import log

Written by the CRM importer on every run (scripts/crm/core.mjs). Rules are in crm.config.json:
a company is **allowed** when it is listed under a brand, **not allowed** when it is in `excludeCompanies`,
and **waiting for a decision** otherwise. Only allowed companies appear on the website.

- Allowed: 175 CRM companies/divisions, 8154 products on brand pages
- Not allowed: 4 companies, 21 active products hidden
- Waiting for a decision (hidden): 103 companies, 128 active products hidden

"Active" = has stock, an MRP or a trade rate in the CRM.

## Waiting for a decision (not shown on the website)

Add the code to a brand's `companies` in crm.config.json to show it, or to `excludeCompanies` to hide it for good.

| CRM code | CRM name | Products | Active | Looks like | Examples |
|---|---|---|---|---|---|
| INDCH | INDOCO REMEDIES GENRIC LTD | 55 | 54 | Indoco Remedies | AGONAC-PLUS TAB; CEPOROCK-200 TAB; CEPOROCK-CV TAB; CHYMOPROVE-AP TAB; CREMACHECK PLUS SYP |
| MAGNIX | MAGNIX HEALTHCARE PVT LTD | 10 | 10 | - | GLOYIS FACEWASH 100ML; GLOYIS SUNSCREEN 75ML; GLOYIS ULTRA CREAM 15GM; MAG-DSR; MAGLULY CREAM 50GM |
| TREATPH | TREATMED PHARMACEUTICALS | 10 | 10 | - | BACTIMUP 10GM; DEZATREAT TAB; DUMED TAB; DUMED OINTMENT 30GM; ESOGERD CAP. |
| ALFABIO | ALFA BIOMED INTERNATIONAL LTD. | 10 | 9 | - | ADNA-FEM TAB; ADNA-MEN TAB; HEMOID TABLET; LIGALFA TAB; HEPATOSHINE TAB |
| MEDIS | SCOT DERMA | 10 | 8 | - | CURAGLOW TAB; ITRACOT-200 CAP; LULINOX-30 CREAM 30GM; FALLAID-F SOLUTION; RAYBEST-SPF 30 LOTION 30ML |
| EGREG | EGREGORE HEALTHCARE | 9 | 8 | - | LIZAMONT TAB; NUMOIST LOTION; HD SOFT MOSURITERS; HD LITE SUNSCREEN 50GM; MILCIUM TAB |
| NEWKOVE | KOVEX LIFE SCIENCES | 8 | 6 | - | MET-OVEX; CERVIFINE; KO-ENDO; KOFERT-GOLD; OXFERT-RV |
| ROL | ROLSON PHARMACEUTICAL | 6 | 4 | - | ROLFEB 40TAB; ROLZOLID 600 TAB; PREDSON 8 MG TAB; ROLCEF 100MG TAB |
| SALV001 | SALVUS PHARMA | 4 | 3 | - | HEPAHEAL  TAB; PLACIN SP TAB; REEBO DSR CAP |
| AUR | AUREL BIOLIFE | 3 | 3 | - | SERMON GOLD CAP; ALTAFER-XT TAB; EFROSA-500 CAP |
| AVIT | AVITUDE PHARMACEUTICAL PVT.LTD | 3 | 3 | - | AV FLORA CAP; AV-CEF TAB; AV-FLOXA TAB |
| CM | COSME MEDICARE. | 27 | 2 | - | REGLAN-INJ.; REGLAN-VIAL. |
| WY | WYETH | 22 | 2 | - | WYSOLONE 10MG; WYSOLONE 5MG TAB |
| RAULE | RAULETTE FORMULATION | 63 | 1 | - | CALCIBON TAB |
| OLES | OLESTRA LIFESCINCES PVT LTD. | 45 | 1 | - | QUINODAY-L500 TAB |
| SGL | (no name) | 39 | 1 | - | ZOBID-VIAL. |
| TRNS | TRANSEDE REMEDIES | 27 | 1 | - | SPIRON XT TAB |
| SMXK | ZUVENTUS | 25 | 1 | - | CORTIMAX-XL SUSP.60ML |
| AAVIGNA | AAVIGHNA HEALTHLIFE PVT LTD. | 16 | 1 | - | GV FORLIN -1 TAB |
| 12SHS | SUPERLATIVE HEALTHCARE PVT.LTD | 132 | 0 | - | (no name) |
| RNB | RANBAXY PHARMACEUTICALS LTD. | 114 | 0 | - | (no name) |
| GEN | (no name) | 102 | 0 | - | (no name) |
| GTL | GUJARAT TERCE LABORATORIES LTD | 101 | 0 | - | (no name) |
| REX | REXCEL PHARMACEUTICALS | 62 | 0 | - | (no name) |
| SNP | SUNRISE REMEDIES PVT LTD | 62 | 0 | - | (no name) |
| CFL | CFL PHARMA LTD. | 52 | 0 | Fdc Pharma | (no name) |
| STC | STANCARE PHARMA LTD. | 51 | 0 | - | (no name) |
| SLD | SALUD CARE PVT LTD | 50 | 0 | - | (no name) |
| COS | COSME HEALTHCARE | 49 | 0 | - | (no name) |
| VASU | VASU ORGANICS PVT LTD | 49 | 0 | - | (no name) |
| BLP | BLUEPHARMACHEM PVT LTD | 44 | 0 | - | (no name) |
| UNC | (no name) | 40 | 0 | - | (no name) |
| ACCU | ACCURATE PHARMACEUTICALS | 39 | 0 | - | (no name) |
| RXT | REXTAR | 38 | 0 | - | (no name) |
| PS | (no name) | 37 | 0 | - | (no name) |
| NVN | NEVAN PHARMACEUTICAL LLP | 35 | 0 | - | (no name) |
| CBG | (no name) | 31 | 0 | - | (no name) |
| RCV. | RANBAXY CV.DIV. | 31 | 0 | - | (no name) |
| ROYA0 | ROYAL SAPPHIRE REMEDIES | 30 | 0 | - | (no name) |
| SUND | SUNRISE REMEDIES PVT AHMBEDABA | 30 | 0 | - | (no name) |
| AFIVE | AFIVE PHARMACEUTICALS | 29 | 0 | - | (no name) |
| ZTA | ZOTA PHARMACEUTICALS | 29 | 0 | - | (no name) |
| ARNEE | ARNEE LIFESCIENCES LLP | 27 | 0 | - | (no name) |
| ELL | ELI-LILLY  COMP.IND.PVT.LTD. | 27 | 0 | - | (no name) |
| KT | KAUSHIKH THERAPUTICS | 25 | 0 | - | (no name) |
| RCV | RANBAXY C.V.DIVISION. | 25 | 0 | - | (no name) |
| NICK | NICK PHARMACETICAL | 24 | 0 | - | (no name) |
| ARICO | ARICO LIFE SCIENCE | 23 | 0 | - | (no name) |
| DAKSH | DAKSH PHARMACEUTICAL | 23 | 0 | - | (no name) |
| PRAS | PRASHIL PHARMACEUTICALS | 22 | 0 | - | (no name) |
| APL | ARBRO PHARMACEUTICALS LTD | 21 | 0 | - | (no name) |
| BIR | BIRLA LIFESCINCE LTD. | 21 | 0 | - | (no name) |
| MAS | MAS HELATHCARE PVT LTD | 21 | 0 | - | (no name) |
| NYAL25 | NYALKARAN PHARMA PVT LTD | 21 | 0 | - | (no name) |
| CLARISE | CLARISEL HEALTHCARE PVT LTD | 20 | 0 | - | (no name) |
| MOR | MORAL PHARMACEUTICAL PVT LTD | 20 | 0 | - | (no name) |
| RPGS | (no name) | 20 | 0 | - | (no name) |
| ZVH | ZINVIN HEALTHCARE PVT.LTD. | 19 | 0 | - | (no name) |
| BACT | BACT INDIA. | 18 | 0 | - | (no name) |
| META | METLAR FORMULATION | 18 | 0 | - | (no name) |
| PDPL | PARENTRAL DRUD PVT LTD. | 18 | 0 | - | (no name) |
| CRL | CROSLANDS | 16 | 0 | - | (no name) |
| KDC | KEDIA HOUSE OF MEDICINES LTD. | 16 | 0 | - | (no name) |
| MYLA0 | MYLAN PHARMACEUTIALS PVT.LTD. | 16 | 0 | - | (no name) |
| SPPL | (no name) | 15 | 0 | - | (no name) |
| VLT | VALIANT PHARMA | 15 | 0 | - | (no name) |
| WON RIE | WONRICH PHARMACEUTICAL PVT LTD | 15 | 0 | - | (no name) |
| AGMD | AGLOWMED | 14 | 0 | - | (no name) |
| KPCL | KEE PHARMA LTD. | 14 | 0 | Fdc Pharma | (no name) |
| MAGNA | MAGMA PHARMACEUTICALS | 14 | 0 | - | (no name) |
| SLPVT | SANDIAZ LAB PVT..LTD. | 14 | 0 | - | (no name) |
| BXT | BAXTON PHARMACIA PVT LTD. | 13 | 0 | - | (no name) |
| RPGA | (no name) | 13 | 0 | - | (no name) |
| YONTUS | YONTUS HEALTHCARE PVT LTD. | 13 | 0 | - | (no name) |
| INDP | INDOPRIDE HEALTH PVT.LTD. | 12 | 0 | - | (no name) |
| NYAL0 | NYALKARAN PHARMA PVT. LTD 2 | 12 | 0 | - | (no name) |
| CLD | CFL LUNDBECK DIVISION | 11 | 0 | - | (no name) |
| IGNIVA1 | IGNIVA MARETING PVT.LTD. | 11 | 0 | - | (no name) |
| SYNT | SYNTHIKO FORMULATION PHARMA P | 11 | 0 | - | (no name) |
| ASTER | ASTER MEDIPHARMA PVT LTD. | 10 | 0 | - | (no name) |
| AURUPHA | AUROPHARMA LIMITED | 10 | 0 | - | (no name) |
| KEDIA | KEDIA PHARMA DIV | 9 | 0 | - | (no name) |
| JNS | JANUS PHARMA | 8 | 0 | - | (no name) |
| CBC | CHANDRA BHAGAT PHARMA PVT LTD | 7 | 0 | - | (no name) |
| LYKA | LYKA LABS LTD. | 7 | 0 | - | (no name) |
| ROTC | RANBAXY OTC DIVISION | 7 | 0 | - | (no name) |
| CPI | (no name) | 4 | 0 | - | (no name) |
| KMKL | KEN PHARMA D | 4 | 0 | Fdc Pharma | (no name) |
| ORAM | ORAMS HEALTHCARE. | 3 | 0 | - | (no name) |
| HIM | (no name) | 2 | 0 | - | (no name) |
| N&GBHL | N  G FORMULATIONS | 2 | 0 | - | (no name) |
| PB | PANACEA BIOTEC | 2 | 0 | - | (no name) |
| RPD | (no name) | 2 | 0 | - | (no name) |
| TSD | (no name) | 2 | 0 | - | (no name) |
| VIB | VIBCARE PHARMA | 2 | 0 | - | (no name) |
| AXN | AXON PHARMA. | 1 | 0 | - | (no name) |
| CFLL | COSME FARMA LABS.LTD. | 1 | 0 | - | (no name) |
| GC | GCW ENTERPRISES | 1 | 0 | - | (no name) |
| HMR | (no name) | 1 | 0 | - | (no name) |
| KAN | (no name) | 1 | 0 | - | (no name) |
| OPTH0 | OPTHO PHARMA | 1 | 0 | - | (no name) |
| RHGS | REGOSHINE HEALTHCARE PVT LTD | 1 | 0 | - | (no name) |
| STL | (no name) | 1 | 0 | - | (no name) |

## Not allowed (in excludeCompanies)

| CRM code | CRM name | Products | Active |
|---|---|---|---|
| GIFT | GIFT | 18 | 17 |
| OLDN001 | OLD N STOPPED | 4 | 2 |
| II7I | GIFT 2 | 2 | 2 |
| PILHL | HEALTHY LIFE DIV. OF PIL | 18 | 0 |

## Allowed (shown on the website)

| Brand page | CRM code | CRM division | Products in CRM | Listed on the page |
|---|---|---|---|---|
| Abbott Pharma | JYABBO1 | ABBOTT | 55 | 53 |
| Abbott Pharma | RPL | RHONE POULENC | 77 | 11 |
| Abbott Pharma | RHONE P | RHONE POULENG GEN | 7 | 0 |
| Adonis Laboratories Pvt Ltd | ADO | ADONIS LABORATRIES PVT LTD | 31 | 31 |
| Ajanta Pharma | AJAM2 | AJANTA PHARMA LIMITED | 7 | 7 |
| Akumentis Healthcare | AKU24 | AKUMENTIS HEALTHCERE | 66 | 65 |
| Alkem Laboratories | ALK | ALKEM LAB LTD | 1 | 1 |
| Amagen India Life Sciences | AMAZ | AMAGEN INDIA LIFE SCIENCES | 18 | 18 |
| Arinna Lifesciences Pvt Ltd | ARINA | ARINNA LIFESCIENCES PVT LTD. | 26 | 26 |
| Arissa Life Science | ALS | ARISSA LIFE SCIENCE | 7 | 7 |
| Aristo Pharma | ARIST | ARISTO PHARMA | 183 | 183 |
| Assurica Life Sciences Pvt Ltd | ASS | ASSURICA LIFE SCIENCES PVT LTD | 17 | 16 |
| Astaris Lifesciences Pvt Ltd | ASTARIS | ASTARIS LIFESCIENCES PVT LTD | 11 | 9 |
| Aventis Pharma | ACS | AVENTIS CHANNEL SALES | 28 | 28 |
| Aventis Pharma | APC | AVENTIS PRIMARY DIVISION. | 12 | 12 |
| Aventis Pharma | ACC | AVENTIS CHRONIC CARE | 22 | 22 |
| Aventis Pharma | AAD | AVENTIS ACUTE DIVISION. | 21 | 21 |
| Bennet Pharmaceutical Pvt Ltd | BPL | BENNET PHARMACEUTICAL PVT.LTD | 31 | 31 |
| Bestochem Formulations | BCFL | BESTOCHEM FORMULATIONS | 45 | 44 |
| Bestochem Formulations | DMK | DISCOVERY MANKIND | 46 | 46 |
| Blucross Pharma | BLC | BLUE CROSS EX | 99 | 98 |
| Blucross Pharma | BLU | BLUE CROSS P LTD | 56 | 56 |
| Blucross Pharma | BLUE | BLUE CROSS | 17 | 17 |
| Blucross Pharma | BLULIF | BLU CROSS LIFE SCIENCIS | 28 | 24 |
| Cachet Pharmaceuticals | CIL | CACHET PHARMACEUTICALS PVT LTD | 79 | 79 |
| Cachet Pharmaceuticals | CRCJ | CACHET PHARMA CEUTICAL LIFE CA | 38 | 38 |
| Cachet Pharmaceuticals | CPIL | CACHET PHARMACEUTICALS PVT.LTD | 2 | 2 |
| Cadila Pharma | CAD | CADILA PHARMA | 46 | 46 |
| Canixa Pharma | CAN | CANIXA LIFESCIENCES PVT LTD. | 64 | 62 |
| Canixa Pharma | CANIXA | CANIXA LIFECE SC 2 | 54 | 53 |
| Canixa Pharma | CANIXA3 | CANIXA LIFESCIENCESCLARKIA | 24 | 24 |
| Coman Pharma | COM | coman | 524 | 479 |
| Coman Pharma | SUN DYO | SUNDYOTA NUMANDIS | 6 | 5 |
| Comed Pharmaceuticals | CMD | COMED CHEMICALS PVT LTD. | 83 | 83 |
| Comed Pharmaceuticals | COMGA | COMED CHEMICALS ALTEZA | 49 | 49 |
| Comed Pharmaceuticals | COMED A | COMED ARISE DIV | 7 | 7 |
| Connote Healthcare | CONH | CONNOTE HEATHCARE | 12 | 12 |
| Cu Card Skincare Div | CUU | CU-CARD SKINCARE DIV. | 5 | 5 |
| Cyrus Remedies Pvt Ltd | CYRUS | CYRUS REMEDIES PVT LTD | 1 | 1 |
| Cytus Healthcare | CYTS088 | CYTUS HEALTHCARE | 11 | 11 |
| Dakshinamurti Pharma Pvt Ltd | DPL | DAKSHINAMURTI PHARMA PVT LTD | 73 | 73 |
| Demorbus India Pvt Ltd | DIPL21 | DEMORBUSINDIAPVT.LTD. | 13 | 13 |
| Dr Reddy | DR L | DR REDDY GENRIC DIV | 85 | 79 |
| Dr Reddy | UCB | UCB INDIA LTD | 21 | 21 |
| E Merck | MPK | MARK PARENTREL LTD | 3 | 3 |
| Emcure Gen Div | EMCGEN | EMCURE GEN DIV | 11 | 11 |
| Erie Pharmaceuticals | WEL23 | ERIE PHARMACEUTICALS | 26 | 26 |
| Fdc Pharma | FD | FDC LTD | 5 | 5 |
| Fluford India | FLR | FLUFORD INDIA | 5 | 5 |
| Franco Pharma | FIL | FRANCO INDIA LIMITED | 58 | 58 |
| Galcare Pharmaceutical Pvt Ltd | GALCARE | GALCARE PHARMACEUTICAL PVT LTD | 57 | 53 |
| German Pharma | GR | GERMAN REMEDIES | 8 | 8 |
| Glaxosmithkline | GSK | GLAXOSMITHCLINE | 54 | 54 |
| Glenmark Pharma | GLEN | GLENMARK PHARMACEUTICAL MAGEST | 107 | 107 |
| Glenmark Pharma | GLENMAL | GLENMARK RESPICARE | 58 | 58 |
| Glenmark Pharma | GLEN0 | GLENMARK  SYNERG | 43 | 42 |
| Glenmark Pharma | GLENRE | GLENMARK RESPIRATORY | 32 | 32 |
| Glenmark Pharma | GLENIN | GLENMNARK INTRGRACE | 55 | 54 |
| Glenmark Pharma | GRECE | GLENAMRK GRACWEEL SPL | 35 | 31 |
| Glenmark Pharma | GLENGRA | GLENMARK GRACEWELL | 43 | 43 |
| Glenmark Pharma | GLENCRI | GLENMARK CRITICA | 17 | 17 |
| Glenmark Pharma | GLAN001 | GLENMARK COSMA CARE | 11 | 11 |
| Glenmark Pharma | GY22 | GLENMARK SYNERG | 7 | 7 |
| Glenmark Pharma | GLHELTH | GLENMARK HEATHON | 18 | 18 |
| Glenmark Pharma | GLEO | GLENMARK OLMAX | 30 | 30 |
| Glenmark Pharma | GLENDR | GLENMARK DERMAX | 22 | 22 |
| Glenmark Pharma | GLENMC | GLENMARKCANDID | 16 | 16 |
| Glenmark Pharma | GLENOTC | GLENMARK CONSUMER CARE | 10 | 10 |
| Glenmark Pharma | GLENMZ | GLENMARKZOLTAN | 8 | 8 |
| Glenmark Pharma | MILEU | GLENMARK MILIEUS | 1 | 1 |
| Glenmark Pharma | ZOL C | GLENMARK ZOLTAN CARE | 22 | 22 |
| Glenmark Pharma | GLCLP | GEN GLENMARK | 2 | 2 |
| Glowderma Lab Pvt Ltd | GLD | GLOWDERMA LAB PVT.LTD | 78 | 77 |
| Grenitta Pharmaceuticals Pvt L | GPH24 | GRENITA PHARMACEUTICALS | 17 | 17 |
| Group Pharmaceuticals Limited | GP | GROUP PHARMACEUTICALS LIMITED. | 52 | 52 |
| Group Pharmaceuticals Limited | DR | (no name) | 14 | 1 |
| Hbl Lifesciences | HBLL001 | HBL LIFESCIENCES    S | 19 | 19 |
| Healing Pharma India Ltd | HEAL PH | HEALING PHARMA INDIA LTD | 894 | 885 |
| Himalaya | HML | HIMALAYA DRUG COMPANY | 55 | 55 |
| Hll Lifecare Ltd | HLL | HINDUSTAN LATEX LTD. | 45 | 44 |
| Ignited India Pharmaceutical P | IGNITED | IGNITED INDIA PHARMACEUTICAL P | 19 | 19 |
| Ikon Remedies Pvt Ltd | IKON | IKON REMEMDIES PVT LTD | 21 | 21 |
| Ind Pharma Company | INSFT | IND-SWIFT LIMITED | 88 | 87 |
| Ind Pharma Company | INDS0 | IND-SWIFT  PVT LTD | 4 | 4 |
| Indchemie | IND 22 | INDCHEMIE HEALTHCARE | 44 | 44 |
| Indchemie | OR | INDCHEMIE HEALTH SPE.PVT.LTD | 68 | 68 |
| Indoco Remedies | INDC | INDOCO REMEDIES | 28 | 28 |
| Indswift Laboratories | INS SR | INDSWIFT SR | 71 | 71 |
| Indswift Laboratories | INS CAR | INDSWIFT CARIDEC DIV | 42 | 42 |
| Indswift Laboratories | INDWUFS | INDSWIFT SIMS DIV | 34 | 34 |
| Indswift Laboratories | INDS | INDSIFT  PVT LTD SI | 7 | 6 |
| Innovcare Pharma | INF | INNOVCARE LIFE SCINENCEFORTIU | 33 | 32 |
| Innovcare Pharma | INN SE | INNOVCARE SERENITY DIV | 20 | 20 |
| Innovcare Pharma | INV | INNOVECARE LIFESCIENCES PVT LT | 22 | 22 |
| Intas Pharmaceuticals | ITS | INTAS PHARMACEUTICAL | 158 | 157 |
| Ipca Laboratories | IPCA | IPCA  LABORATORIES LTD. | 195 | 194 |
| J B Chemicals Pvt Ltd | UNQ | UNIQUE PHARMACEUTICALS | 154 | 154 |
| J B Chemicals Pvt Ltd | JBCHEM | J.B CHEMICALS PVT LTD | 1 | 1 |
| Jagsonpal | JP | JAGSONPAL PHARMACEUTICALS LTD. | 22 | 22 |
| Johnson Johnson | JJ | JOHNSON  JOHNSON | 40 | 40 |
| Juggat Pharma | JGT | JUGGAT PHARMA | 3 | 3 |
| Kelgan Pharmaceutical Pvt Ltd | KEL23 | KELGAN PHARMACEUTICAL PVT.LTD. | 12 | 10 |
| Kenmed Pharma Pvt Ltd | KENM | KENKED PHARMA | 19 | 19 |
| Kenrox Healthcare Pvt Ltd | KENROX | KENROX HEALTHCARE PVT. LTD | 6 | 6 |
| Kepler Pharma | KPEL | KEPLER HEALTHCARE PVT LTD. | 67 | 67 |
| Kepler Pharma | KEP OPA | KEPLER HEALTHCARE OPEL | 36 | 36 |
| Kepler Pharma | KEP SKI | KEPLER SKIN INFINITY HEATH CAR | 34 | 31 |
| Khandelwal Laboratories | 23KLAB | KHANDELWAL LABORATORIES | 46 | 46 |
| Klm Laboratories | KLM | KLM LABORATRIES PVT LTD | 26 | 14 |
| Knoll Pharmaceuticals | KN | KNOLL | 20 | 20 |
| Laures Pharmaceutical Pvt Ltd | LPLP | LAURES PHARMACETICAL PVT LTD | 116 | 116 |
| Lincoln Pharma | LINCON | LINCOLN PHARMACEUTICAL LTD | 232 | 228 |
| Lincoln Pharma | LINCOL2 | LINCOLN PHARMACEUTICAL PC | 99 | 87 |
| Lupin Pharma | LUPI GE | LUPIN GENRICES | 6 | 1 |
| Mankind Pharma | MKD | MANKIND PHARMA LTD. | 66 | 64 |
| Mapra Pharmaceuticals | MAPRA | MAPRA PHARMACEUTICALS | 1 | 1 |
| Martyn | MART | MARTYN NIKK PHARMA INDIA LTD | 7 | 7 |
| Martyn | MHLL | MARTIN AND HARRIS | 7 | 7 |
| Mclean Laboratories | MCL | MCLEAN LABORATORIES | 34 | 34 |
| Med Manor Organics Pvt Ltd | MED | MED MANOR ORGANICS PVT LTD | 58 | 56 |
| Med Manor Organics Pvt Ltd | MEDG | MED MANOR ORGANICS GLORIA | 35 | 35 |
| MEDELY | MDL | MEDLEY PHARMA | 59 | 2 |
| Meksun Biotec Pvt | MEK | MAKSUN BIOTECH PAT LTD | 159 | 155 |
| Merion Pharma | MERI | MERION CARE | 109 | 109 |
| Micro | MIC | MICRO GEN RIC DIV | 15 | 14 |
| Nabarun Life Sciences | NABA | NABARUN LIFE SCIENCES | 41 | 41 |
| Neuborn Life Sciences | NEUBLFS | NEUBORN LIFE SCIENCES | 117 | 117 |
| Nicholas Pharma | NVD | NICHOLAS ZIVON | 12 | 12 |
| Nicholas Pharma | NCD | NICHOLAS CARDEX | 24 | 24 |
| Nicholas Pharma | NMS | NICHOLAS M.S. | 15 | 15 |
| Olcare Laboratories | OL | OLCARE  LABORATOIES | 98 | 75 |
| Olcare Laboratories | OL CA | EVACARE DIV OLCARE PHARMA | 1 | 1 |
| Pfizer | PFZ | PFIZER LIMITED | 19 | 19 |
| Pil Psychotropics India Ltd | PIL | PSYCHOTROPICS INDIA LIMITED | 40 | 40 |
| Piramal Pharma | NPT | PIRAMAL HEATH CARE TRU CARE 2 | 35 | 34 |
| Protec Pharma | PRTC | PROTEC | 2 | 2 |
| Radical Div Of Pil | PILRC | RADICAL DIV. OF PIL | 32 | 32 |
| Radico Remedies Bipl | RDC | RADICO REMEDIES BIPL | 29 | 29 |
| Rapross Pharmaceuticals P Ltd | RAP | RAPROSS PHARMACEUTICALS P.LTD | 24 | 24 |
| Raptakos Brett Co Ltd | RPBN | RAPTAKOSBRETT COLTD | 5 | 5 |
| Research Pharma | SER | RESEARCH PHARMA | 58 | 58 |
| Rv Lifesciences Ltd | 001 | RV LIFESCIENCES LTD | 48 | 45 |
| Rv Lifesciences Ltd | RVLI001 | R V LIFESCIENCES | 15 | 14 |
| Segull Pharma | SPL | SEGULL PHARMA | 52 | 47 |
| Segull Pharma | SEAGL | SEAGULL LABS PVT LTD | 44 | 43 |
| Sertec Pharmaceuticals | SET | SERTEC PHARMACEUTICALS | 35 | 33 |
| Shreya Life Sciences | SHREY | SHREYA LIFE SCINCES PVT LTD | 42 | 35 |
| Shreya Life Sciences | SHREYAP | SHREYA  PHARMA  MAN DIV | 7 | 5 |
| Shreya Life Sciences | SHRY | SHREYA SCIENCES PVT.LTD. | 8 | 8 |
| Solderma Pharma | SOL | SOL DERMA PHARMACEUTICALS PVT | 50 | 46 |
| Solderma Pharma | SOL C | SOLDERMA PHARMA CORIUM DIV | 7 | 7 |
| Solderma Pharma | CCT | CACHET PHARMACEUTICAL INTIVA | 14 | 14 |
| Sunwin Healthcare Pvt Ltd | SWIN | SUNWIN HEALTHCARE PVT. LTD | 19 | 19 |
| Svizera Healthcare | SVIM | SVIZERA HEATHCAREMANAV CARE | 63 | 63 |
| Svizera Healthcare | SVIG | SVIZERA GYNK DIV. | 64 | 64 |
| Svizera Healthcare | SVIZ | SVIZERA HEALTH CARE | 72 | 72 |
| Swiss Medicare Pvt Ltd | SWISS24 | SWISS MEDICARE PVT.LTD. | 64 | 63 |
| Syncom Formulations (I) Ltd. | SYMM25 | SYNCOM FORMULATIONS I LTD. | 20 | 15 |
| T T K Pharma | TTK | T.T.K. PHARMA | 39 | 39 |
| Tablet India | TABLETS | TABLETSINDIA LIMITED | 10 | 10 |
| Torrent Pharma | TORENT | TORRENT PHARMA GEN DIV | 155 | 154 |
| Torrent Pharma | TRNT | TORRENT PHARMACEUTICAL | 5 | 5 |
| Torrent Pharma (Unichem) | UNICH | UNICHEM LABORATORIES LTD. | 76 | 76 |
| Troika Pharma | TRI | TROIKA PHARMA | 7 | 7 |
| Unimarck Pharma | UMK | UNIMARCK PHARMA I  LTD | 124 | 124 |
| Univentis Medicare | UNIM | UNIVENTIS MEDICARE | 43 | 43 |
| Universal Pharmaceuticals Pvt | WEL23GP | UNIVERSAL PHARMACEUTICALS PVT. | 250 | 249 |
| Wallace Pharma | WP | WALLACE PHARMACEUTICAL | 63 | 62 |
| Wallace Pharma | EBD | ELDER PHARMACEUTICAL | 2 | 2 |
| West Coast Pharma | WEST C | WESTCOST PHARMACEUTICALS | 67 | 67 |
| West Coast Pharma | WES DER | WEST-COST PHARMA DERMA DIV | 20 | 20 |
| West Coast Pharma | WACA21 | WEST COAST PHARMACEUTICALS | 2 | 2 |
| Willcare Life Sciences | WILCR | WILLCARE LIFE SCIENCES | 15 | 15 |
| Wockhardt | WOCK25 | WOCKHARDT PHARMA | 11 | 11 |
| Zydus Cadila Healthcare | ZDC | ZYDUSCADILAHEALTHCARE | 41 | 41 |
