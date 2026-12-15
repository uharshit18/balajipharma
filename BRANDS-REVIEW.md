# Brand review: Google Sheet vs CRM (15 Dec 2026)

Prepared for the owner's decision. Two independent reviews checked this work: a data engineer recomputed every match from scratch, and a pharma business analyst reviewed the groupings.

- **Sources:** the live Google Sheet "clean_mrp_mixed_source" (132 tabs, 8,217 rows, read 15 Dec) and the CRM export `1Products.json` of 15 Dec 10:58 (10,913 products, 282 CRM companies/divisions).
- **How products are matched:** by **CRM product code**. The sheet has a ProductCode column, so each coded row points at one exact CRM product. 7,736 rows have a code, and every one exists in the CRM. 481 rows have no code.
- **"Active"** means the CRM has stock, an MRP or a trade rate for the product.

## What changed on the website (already done, not pushed)

1. **Only allowed companies are shown.** Before, 18 CRM companies that are not in your sheet were searchable on the site (74 products: Magnix, Treatmed, Wyeth and others in List 2b). They are now hidden until you decide.
2. **Every coded product in your sheet is on its brand page.**
   - **Missing products:** 382 sheet products were missing because the CRM has no stock, MRP or rate for them. They are back, without a price, as on the old site.
   - **Products in the wrong tab:** 30 products sit in a different tab than their CRM division (24 Ind-Swift products in your "Ind" tab, Supradyn in "Nicholas", and others). They now appear where your sheet puts them (`productBrand` in crm.config.json).
   - **Total:** brand pages list 8,154 products.
   - **Why a page can still have fewer products than its tab:** 481 sheet rows have no CRM code, and 95 rows repeat a code already in the same tab.
3. **New products of a brand in your sheet are added automatically** when the CRM gives them stock, an MRP or a trade rate, as you asked. Today that is 548 products (column "Added from CRM" in List 1).
4. **Indoco Remedies Generic is hidden until you decide.** I had merged it into Indoco by name. Our data engineer found that none of its 55 products is in your Indoco tab, so by your rule it now waits for your decision (D3). J.B Chemicals' small JBCHEM division is in your sheet, so it was added.
5. **Every CRM update is sorted the same way** and logged in `data/brands/_import-log.md`:
   - **Allowed**: the CRM division is listed under a brand in `crm.config.json`, so its products appear on that brand page.
   - **Not allowed**: the division is in `excludeCompanies`, so it never appears.
   - **Waiting for a decision**: any other company, e.g. a new one in the CRM. It is hidden and listed in the log with example products and, when its name starts like a brand you serve, the brand it probably belongs to ("Looks like").
   The office sync agent commits that log with the data, so you can read it on GitHub after each update.

## Decisions I need from you

**D1. New companies (List 2b): add as new brands, or not served?** Our pharma analyst classed these 14 as independent companies: Magnix, Treatmed, Alfa Biomed, Egregore, Scot Derma, Kovex, Rolson, Salvus, Avitude, Aurel Biolife, Transede, Raulette, Olestra, Aavighna. For each one you add, I create a new brand page.

**D2. Companies the analyst says belong to brands you already have:**
- Wyeth (Wysolone, Ovral) → **Pfizer** (Wyeth India merged into Pfizer in 2014)
- Zuventus → **Emcure** (an Emcure subsidiary)
- Cosme Medicare → a new brand, together with the other Cosme/CFL codes
- the nameless code SGL → not served

**D3. Indoco Remedies Generic (55 products, 54 in stock): show under Indoco, make it a new brand, or not served?** It is hidden now. The other divisions in List 2a stay merged, because each is the company named by its sheet tab or a clear division of it.
- **Tablets India:** the name matches your TABLET-INDIA tab, but its 10 products (Astymin, Ecoviva) differ from the one product in the tab (Bifilac).
- **Lupin Genrices:** matches only 1 of the 7 rows in your LUPIN tab.

Tell me if either of these is wrong.

**D4. Groupings in your own sheet that look wrong.** Apart from Sundyota (4 in stock), none of these products has stock or a price today. They are still listed, without a price, on these pages:

| Division | Your sheet puts it under | Analyst says |
|---|---|---|
| Discovery Mankind (46 products) | Bestochem | Mankind |
| Elder Pharmaceutical (2) | Wallace | Torrent (Elder's brands went to Torrent in 2014) |
| Martin and Harris (7) | Martyn | an unrelated company (look-alike name) |
| Cachet Pharmaceutical Intiva (14) | Solderma | Cachet |
| Sundyota Numandis (6, 4 in stock) | Coman | an independent company |

The analyst also noted that many "coman" products (Blumox, Tusq, Extacef) are Blue Cross brands, so please confirm "Coman" is a company you serve as its own brand.

**D5. Sheet products with no CRM code: show them?**
- **What they are:** 324 rows in brands the CRM still carries have no ProductCode in your sheet. The site cannot link them to a CRM product, so they are **not on the website**.
- **Where they are:**

| Brand | Rows with no code | Rows in the tab | Products on the site |
|---|---|---|---|
| Alkem | 51 | 53 | 1 |
| Dr Reddy | 51 | 134 | 100 |
| KLM | 41 | 41 | 14 |
| FDC | 32 | 37 | 5 |
| Aristo | 29 | 216 | 183 |
| Glenmark | 15 | 538 | 475 |
| Indoco | 11 | 41 | 28 |
| Pfizer | 9 | 30 | 19 |

- **Why they are missing:** our data engineer matched only 68 of them to a CRM product by name, so most look discontinued.
- **Option a:** list them by name with the sheet's MRP and an "ask for availability" note, as the old site did. I recommend this for brands where the CRM has almost nothing, such as Alkem and FDC.
- **Option b:** leave them off, since your billing system no longer carries them.
- **Option c:** your team adds the codes in the sheet, and I re-run the import.

**D6. Optional, later: duplicate brand pages for one parent company.** Examples:
- Torrent + Torrent Pharma (Unichem)
- J.B Chemicals ×2
- PIL + Radical + Psycotropics
- Ind + Indswift
- Glaxo + GlaxoSmithKline

Merging them keeps both URLs (the old one redirects). Tell me if you want it.

## List 1 - Brands in the sheet (132) and the CRM divisions under each

Divisions marked *(by name)* are not in the sheet by code; I matched them by company name. All others are proven by the sheet's own product codes.

| # | Website brand | Sheet tab | CRM divisions [code] | Rows in sheet | On website now | Added from CRM (not in sheet) |
|---|---|---|---|---|---|---|
| 1 | Abbott Pharma | Abbott | ABBOTT [JYABBO1]; RHONE POULENG GEN [RHONE P] *(by name)*; RHONE POULENC [RPL] | 51 | 63 | 19 |
| 2 | Adonis Laboratories Pvt Ltd | Adonis Laboratries Pvt Ltd | ADONIS LABORATRIES PVT LTD [ADO] | 31 | 31 | 0 |
| 3 | Aimil Pharma | AIMILL PHARAMA | - (no longer in the CRM) | 4 | 4 | - |
| 4 | Ajanta Pharma | Ajanta | AJANTA PHARMA LIMITED [AJAM2] | 9 | 6 | 5 |
| 5 | Akumentis Healthcare | Akumentis Healthcere | AKUMENTIS HEALTHCERE [AKU24] | 66 | 65 | 0 |
| 6 | Alembic Pharma | ALEMBIC | - (no longer in the CRM) | 9 | 9 | - |
| 7 | Alkem Laboratories | Alkem | ALKEM LAB LTD [ALK] | 53 | 1 | 0 |
| 8 | Amagen India Life Sciences | Amagen India Life Sciences | AMAGEN INDIA LIFE SCIENCES [AMAZ] | 18 | 18 | 0 |
| 9 | Apex Pharma | APEX | - (no longer in the CRM) | 2 | 2 | - |
| 10 | Arinna Lifesciences Pvt Ltd | Arinna Lifesciences Pvt Ltd. | ARINNA LIFESCIENCES PVT LTD. [ARINA] | 26 | 26 | 0 |
| 11 | Arissa Life Science | Arissa Life Science | ARISSA LIFE SCIENCE [ALS] | 7 | 7 | 0 |
| 12 | Aristo Pharma | Aristo | ARISTO PHARMA [ARIST] | 216 | 183 | 5 |
| 13 | Assurica Life Sciences Pvt Ltd | Assurica Life Sciences Pvt Ltd | ASSURICA LIFE SCIENCES PVT LTD [ASS] | 15 | 16 | 1 |
| 14 | Astaris Lifesciences Pvt Ltd | Astaris Lifesciences Pvt Ltd | ASTARIS LIFESCIENCES PVT LTD [ASTARIS] | 2 | 9 | 7 |
| 15 | Aventis Pharma | Aventis | AVENTIS ACUTE DIVISION. [AAD]; AVENTIS CHRONIC CARE [ACC]; AVENTIS CHANNEL SALES [ACS]; AVENTIS PRIMARY DIVISION. [APC] | 83 | 83 | 0 |
| 16 | Bennet Pharmaceutical Pvt Ltd | Bennet Pharmaceutical Pvt.Ltd | BENNET PHARMACEUTICAL PVT.LTD [BPL] | 31 | 31 | 0 |
| 17 | Bestochem Formulations | Bestochem Formulations | BESTOCHEM FORMULATIONS [BCFL]; DISCOVERY MANKIND [DMK] | 82 | 90 | 8 |
| 18 | Biochem Pharma | BIOCHEM | - (no longer in the CRM) | 12 | 12 | - |
| 19 | Blucross Pharma | Blucross | BLUE CROSS EX [BLC]; BLUE CROSS P LTD [BLU]; BLUE CROSS [BLUE]; BLU CROSS LIFE SCIENCIS [BLULIF] | 198 | 195 | 8 |
| 20 | Boots Knoll Pharma | BOOTS-KNOLL | - (no longer in the CRM) | 1 | 1 | - |
| 21 | Cachet Pharmaceuticals | Cachet | CACHET PHARMACEUTICALS PVT LTD [CIL]; CACHET PHARMACEUTICALS PVT.LTD [CPIL]; CACHET PHARMA CEUTICAL LIFE CA [CRCJ] | 118 | 119 | 2 |
| 22 | Cadila Pharma | Cadila | CADILA PHARMA [CAD] | 53 | 46 | 0 |
| 23 | Canixa Pharma | Canixa | CANIXA LIFESCIENCES PVT LTD. [CAN]; CANIXA LIFECE SC 2 [CANIXA]; CANIXA LIFESCIENCESCLARKIA [CANIXA3] | 119 | 139 | 21 |
| 24 | Cipla | CIPLA | - (no longer in the CRM) | 59 | 59 | - |
| 25 | Coman Pharma | Coman | coman [COM]; SUNDYOTA NUMANDIS [SUN DYO] | 460 | 485 | 27 |
| 26 | Comed Pharmaceuticals | Comed | COMED CHEMICALS PVT LTD. [CMD]; COMED ARISE DIV [COMED A]; COMED CHEMICALS ALTEZA [COMGA] | 139 | 139 | 0 |
| 27 | Connote Healthcare | Connote Heathcare | CONNOTE HEATHCARE [CONH] | 12 | 12 | 0 |
| 28 | Cu Card Skincare Div | Cu-Card Skincare Div. | CU-CARD SKINCARE DIV. [CUU] | 5 | 5 | 0 |
| 29 | Cyrus Remedies Pvt Ltd | Cyrus Remedies Pvt Ltd | CYRUS REMEDIES PVT LTD [CYRUS] | 1 | 1 | 0 |
| 30 | Cytus Healthcare | Cytus Healthcare | CYTUS HEALTHCARE [CYTS088] | 9 | 11 | 2 |
| 31 | Dakshinamurti Pharma Pvt Ltd | Dakshinamurti Pharma Pvt Ltd | DAKSHINAMURTI PHARMA PVT LTD [DPL] | 72 | 73 | 1 |
| 32 | Demorbus India Pvt Ltd | Demorbus(India)Pvt.Ltd. | DEMORBUSINDIAPVT.LTD. [DIPL21] | 13 | 13 | 0 |
| 33 | Dr Reddy | Dr Reddy | DR REDDY GENRIC DIV [DR L]; UCB INDIA LTD [UCB] | 134 | 100 | 19 |
| 34 | Duphar Pharma | DUPHAR | - (no longer in the CRM) | 6 | 6 | - |
| 35 | E Merck | E-MERCK | MARK PARENTREL LTD [MPK] | 9 | 3 | 0 |
| 36 | Emcure Gen Div | Emcure Gen Div | EMCURE GEN DIV [EMCGEN] | 11 | 11 | 0 |
| 37 | Erie Pharmaceuticals | Erie Pharmaceuticals | ERIE PHARMACEUTICALS [WEL23] | 14 | 26 | 12 |
| 38 | Fdc Pharma | Fdc | FDC LTD [FD] | 37 | 5 | 0 |
| 39 | Fluford India | Fluford India | FLUFORD INDIA [FLR] | 5 | 5 | 0 |
| 40 | Franco Pharma | Franco | FRANCO INDIA LIMITED [FIL] | 63 | 58 | 1 |
| 41 | Galcare Pharmaceutical Pvt Ltd | Galcare Pharmaceutical Pvt Ltd | GALCARE PHARMACEUTICAL PVT LTD [GALCARE] | 50 | 53 | 3 |
| 42 | German Pharma | German | GERMAN REMEDIES [GR] | 12 | 8 | 0 |
| 43 | Glaxo | GLAXO | - (no longer in the CRM) | 8 | 8 | - |
| 44 | Glaxosmithkline | Glaxosmithkline | GLAXOSMITHCLINE [GSK] | 54 | 54 | 0 |
| 45 | Glenmark Pharma | Glenmark | GLENMARK COSMA CARE [GLAN001]; GEN GLENMARK [GLCLP]; GLENMARK PHARMACEUTICAL MAGEST [GLEN]; GLENMARK  SYNERG [GLEN0]; GLENMARK CRITICA [GLENCRI]; GLENMARK DERMAX [GLENDR]; GLENMARK GRACEWELL [GLENGRA]; GLENMNARK INTRGRACE [GLENIN]; GLENMARK RESPICARE [GLENMAL]; GLENMARKCANDID [GLENMC]; GLENMARKZOLTAN [GLENMZ]; GLENMARK CONSUMER CARE [GLENOTC]; GLENMARK RESPIRATORY [GLENRE]; GLENMARK OLMAX [GLEO]; GLENMARK HEATHON [GLHELTH]; GLENAMRK GRACWEEL SPL [GRECE]; GLENMARK SYNERG [GY22]; GLENMARK MILIEUS [MILEU] *(by name)*; GLENMARK ZOLTAN CARE [ZOL C] | 538 | 532 | 16 |
| 46 | Glowderma Lab Pvt Ltd | Glowderma Lab Pvt.Ltd | GLOWDERMA LAB PVT.LTD [GLD] | 76 | 77 | 2 |
| 47 | Grenitta Pharmaceuticals Pvt L | Grenitta Pharmaceuticals Pvt L | GRENITA PHARMACEUTICALS [GPH24] | 15 | 17 | 2 |
| 48 | Group Pharmaceuticals Limited | Group Pharmaceuticals Limited. | (no name) [DR] *(by name)*; GROUP PHARMACEUTICALS LIMITED. [GP] | 53 | 54 | 1 |
| 49 | Gufic | GUFIC | - (no longer in the CRM) | 1 | 1 | - |
| 50 | Hbl Lifesciences | Hbl Lifesciences | HBL LIFESCIENCES    S [HBLL001] | 18 | 19 | 1 |
| 51 | Healing Pharma India Ltd | Healing Pharma India Ltd | HEALING PHARMA INDIA LTD [HEAL PH] | 768 | 884 | 122 |
| 52 | Himalaya | Himalaya | HIMALAYA DRUG COMPANY [HML] | 66 | 55 | 0 |
| 53 | Hll Lifecare Ltd | Hll Lifecare Ltd. | HINDUSTAN LATEX LTD. [HLL] | 42 | 44 | 2 |
| 54 | Hoechst Pharma | HOUECHST | - (no longer in the CRM) | 1 | 1 | - |
| 55 | Ignited India Pharmaceutical P | Ignited India Pharmaceutical P | IGNITED INDIA PHARMACEUTICAL P [IGNITED] | 16 | 19 | 3 |
| 56 | Ikon Remedies Pvt Ltd | Ikon Rememdies Pvt Ltd | IKON REMEMDIES PVT LTD [IKON] | 21 | 21 | 0 |
| 57 | Ind Pharma Company | Ind | IND-SWIFT  PVT LTD [INDS0]; IND-SWIFT LIMITED [INSFT] | 116 | 115 | 1 |
| 58 | Indchemie | Indchemie | INDCHEMIE HEALTHCARE [IND 22]; INDCHEMIE HEALTH SPE.PVT.LTD [OR] | 107 | 112 | 6 |
| 59 | Indoco Remedies | Indoco | INDOCO REMEDIES [INDC] | 41 | 28 | 2 |
| 60 | Indswift Laboratories | Indswift | INDSIFT  PVT LTD SI [INDS]; INDSWIFT SIMS DIV [INDWUFS]; INDSWIFT CARIDEC DIV [INS CAR]; INDSWIFT SR [INS SR] | 109 | 129 | 21 |
| 61 | Innovcare Pharma | Innovcare | INNOVCARE LIFE SCINENCEFORTIU [INF]; INNOVCARE SERENITY DIV [INN SE]; INNOVECARE LIFESCIENCES PVT LT [INV] | 74 | 74 | 0 |
| 62 | Intas Pharmaceuticals | Intas | INTAS PHARMACEUTICAL [ITS] | 161 | 157 | 0 |
| 63 | Ipca Laboratories | Ipca | IPCA  LABORATORIES LTD. [IPCA] | 210 | 194 | 2 |
| 64 | J B Chemicals | J.B CHEMICALS | - (no longer in the CRM) | 6 | 6 | - |
| 65 | J B Chemicals Pvt Ltd | J.B Chemicals Pvt Ltd | UNIQUE PHARMACEUTICALS [UNQ]; J.B CHEMICALS PVT LTD [JBCHEM] | 154 | 155 | 1 |
| 66 | Jagsonpal | Jagsonpal | JAGSONPAL PHARMACEUTICALS LTD. [JP] | 24 | 22 | 0 |
| 67 | Johnson Johnson | Johnson & Johnson | JOHNSON  JOHNSON [JJ] | 40 | 40 | 0 |
| 68 | Juggat Pharma | Juggat | JUGGAT PHARMA [JGT] | 7 | 3 | 0 |
| 69 | Kelgan Pharmaceutical Pvt Ltd | Kelgan Pharmaceutical Pvt.Ltd. | KELGAN PHARMACEUTICAL PVT.LTD. [KEL23] | 10 | 10 | 0 |
| 70 | Kenmed Pharma Pvt Ltd | Kenmed Pharma Pvt Ltd | KENKED PHARMA [KENM] | 19 | 19 | 0 |
| 71 | Kenrox Healthcare Pvt Ltd | Kenrox Healthcare Pvt. Ltd | KENROX HEALTHCARE PVT. LTD [KENROX] | 6 | 6 | 0 |
| 72 | Kepler Pharma | Kepler | KEPLER HEALTHCARE OPEL [KEP OPA]; KEPLER SKIN INFINITY HEATH CAR [KEP SKI]; KEPLER HEALTHCARE PVT LTD. [KPEL] | 126 | 134 | 8 |
| 73 | Khandelwal Laboratories | Khandelwal Laboratories | KHANDELWAL LABORATORIES [23KLAB] | 46 | 46 | 0 |
| 74 | Klm Laboratories | KLM LABORATORIES | KLM LABORATRIES PVT LTD [KLM] *(by name)* | 41 | 14 | 14 |
| 75 | Knoll Pharmaceuticals | Knoll | KNOLL [KN] | 20 | 20 | 0 |
| 76 | Laures Pharmaceutical Pvt Ltd | Laures Pharmacetical Pvt Ltd | LAURES PHARMACETICAL PVT LTD [LPLP] | 114 | 114 | 0 |
| 77 | Lincoln Pharma | Lincoln | LINCOLN PHARMACEUTICAL PC [LINCOL2]; LINCOLN PHARMACEUTICAL LTD [LINCON] | 307 | 316 | 10 |
| 78 | Lupin Pharma | LUPIN | LUPIN GENRICES [LUPI GE] *(by name)* | 7 | 1 | 1 |
| 79 | Macleods Pharma | MACLEODS | - (no longer in the CRM) | 32 | 32 | - |
| 80 | Mankind Pharma | Mankind | MANKIND PHARMA LTD. [MKD] | 73 | 64 | 0 |
| 81 | Mapra Pharmaceuticals | Mapra Pharmaceuticals | MAPRA PHARMACEUTICALS [MAPRA] | 1 | 1 | 0 |
| 82 | Martyn | Martyn | MARTYN NIKK PHARMA INDIA LTD [MART]; MARTIN AND HARRIS [MHLL] | 14 | 14 | 0 |
| 83 | Mayer Pharma | MAYER | - (no longer in the CRM) | 1 | 1 | - |
| 84 | Mclean Laboratories | Mclean Laboratories | MCLEAN LABORATORIES [MCL] | 34 | 34 | 0 |
| 85 | Med Manor Organics Pvt Ltd | Med Manor Organics Pvt Ltd | MED MANOR ORGANICS PVT LTD [MED]; MED MANOR ORGANICS GLORIA [MEDG] | 81 | 91 | 10 |
| 86 | MEDELY | MEDELY | MEDLEY PHARMA [MDL] *(by name)* | 4 | 2 | 2 |
| 87 | Meksun Biotec Pvt | Meksun Biotec Pvt | MAKSUN BIOTECH PAT LTD [MEK] | 150 | 155 | 7 |
| 88 | Merion Pharma | Merion | MERION CARE [MERI] | 110 | 109 | 1 |
| 89 | Micro | Micro | MICRO GEN RIC DIV [MIC] | 18 | 14 | 3 |
| 90 | Nabarun Life Sciences | Nabarun Life Sciences | NABARUN LIFE SCIENCES [NABA] | 41 | 41 | 0 |
| 91 | Neuborn Life Sciences | Neuborn Life Sciences | NEUBORN LIFE SCIENCES [NEUBLFS] | 106 | 117 | 11 |
| 92 | Nicholas Pharma | Nicholas | NICHOLAS CARDEX [NCD]; NICHOLAS M.S. [NMS]; NICHOLAS ZIVON [NVD] | 52 | 52 | 0 |
| 93 | Olcare Laboratories | Olcare  Laboratoies | OLCARE  LABORATOIES [OL]; EVACARE DIV OLCARE PHARMA [OL CA] *(by name)* | 49 | 76 | 27 |
| 94 | Otsira Genetica | OTSIRA GENETICA | - (no longer in the CRM) | 10 | 10 | - |
| 95 | Pfizer | Pfizer | PFIZER LIMITED [PFZ] | 30 | 19 | 1 |
| 96 | Pil Psychotropics India Ltd | Pil (Psychotropics India Ltd.) | PSYCHOTROPICS INDIA LIMITED [PIL] | 40 | 40 | 1 |
| 97 | Piramal Pharma | Piramal | PIRAMAL HEATH CARE TRU CARE 2 [NPT] | 34 | 34 | 1 |
| 98 | Protec Pharma | Protec | PROTEC [PRTC] | 2 | 2 | 0 |
| 99 | PSYCOTROPICS | PSYCOTROPICS | - (no longer in the CRM) | 1 | 1 | - |
| 100 | Radical Div Of Pil | Radical (Div. Of Pil) | RADICAL DIV. OF PIL [PILRC] | 32 | 32 | 0 |
| 101 | Radico Remedies Bipl | Radico Remedies Bipl | RADICO REMEDIES BIPL [RDC] | 28 | 29 | 1 |
| 102 | Rapross Pharmaceuticals P Ltd | Rapross Pharmaceuticals P.Ltd | RAPROSS PHARMACEUTICALS P.LTD [RAP] | 24 | 24 | 0 |
| 103 | Raptakos Brett Co Ltd | Raptakos,Brett& Co,Ltd | RAPTAKOSBRETT COLTD [RPBN] | 5 | 5 | 0 |
| 104 | Research Pharma | Research Pharma | RESEARCH PHARMA [SER] | 54 | 58 | 4 |
| 105 | RPG LIFE | RPG LIFE | - (no longer in the CRM) | 5 | 5 | - |
| 106 | Rv Lifesciences Ltd | Rv Lifesciences Ltd | RV LIFESCIENCES LTD [001]; R V LIFESCIENCES [RVLI001] | 44 | 59 | 18 |
| 107 | Sanofi India Ltd | SANOFI INDIA LTD | - (no longer in the CRM) | 10 | 10 | - |
| 108 | Segull Pharma | Segull | SEAGULL LABS PVT LTD [SEAGL]; SEGULL PHARMA [SPL] | 89 | 90 | 1 |
| 109 | Sertec Pharmaceuticals | Sertec Pharmaceuticals | SERTEC PHARMACEUTICALS [SET] | 29 | 33 | 4 |
| 110 | Shreya Life Sciences | Shreya | SHREYA LIFE SCINCES PVT LTD [SHREY]; SHREYA  PHARMA  MAN DIV [SHREYAP]; SHREYA SCIENCES PVT.LTD. [SHRY] | 11 | 48 | 37 |
| 111 | Sigma Labo Pharma | SIGMA LABO. | - (no longer in the CRM) | 1 | 1 | - |
| 112 | Solderma Pharma | Solderma | CACHET PHARMACEUTICAL INTIVA [CCT]; SOL DERMA PHARMACEUTICALS PVT [SOL]; SOLDERMA PHARMA CORIUM DIV [SOL C] | 66 | 67 | 1 |
| 113 | Sun Pharmaceutical | SUN PHARMACEUTICAL | - (no longer in the CRM) | 4 | 4 | - |
| 114 | Sunwin Healthcare Pvt Ltd | Sunwin Healthcare Pvt. Ltd | SUNWIN HEALTHCARE PVT. LTD [SWIN] | 19 | 19 | 0 |
| 115 | Svizera Healthcare | Svizera | SVIZERA GYNK DIV. [SVIG]; SVIZERA HEATHCAREMANAV CARE [SVIM]; SVIZERA HEALTH CARE [SVIZ] | 197 | 199 | 4 |
| 116 | Swiss Medicare Pvt Ltd | Swiss Medicare Pvt.Ltd. | SWISS MEDICARE PVT.LTD. [SWISS24] | 52 | 63 | 11 |
| 117 | Syncom Formulations (I) Ltd. | Syncom Formulations (I) Ltd. | SYNCOM FORMULATIONS I LTD. [SYMM25] | 14 | 15 | 1 |
| 118 | T T K Pharma | T.T.K. Pharma | T.T.K. PHARMA [TTK] | 39 | 39 | 0 |
| 119 | Tablet India | TABLET-INDIA | TABLETSINDIA LIMITED [TABLETS] *(by name)* | 1 | 10 | 10 |
| 120 | Torrent Pharma | Torrent | TORRENT PHARMA GEN DIV [TORENT]; TORRENT PHARMACEUTICAL [TRNT] | 143 | 159 | 28 |
| 121 | Torrent Pharma (Unichem) | Torrent Pharma | UNICHEM LABORATORIES LTD. [UNICH] | 77 | 76 | 0 |
| 122 | Troika Pharma | Troika | TROIKA PHARMA [TRI] | 8 | 7 | 0 |
| 123 | Unimarck Pharma | Unimarck | UNIMARCK PHARMA I  LTD [UMK] | 122 | 124 | 6 |
| 124 | Unisankyo Pharma | UNISANKYO | - (no longer in the CRM) | 3 | 3 | - |
| 125 | Univentis Medicare | Univentis Medicare | UNIVENTIS MEDICARE [UNIM] | 43 | 43 | 0 |
| 126 | Universal Pharmaceuticals Pvt | Universal Pharmaceuticals Pvt. | UNIVERSAL PHARMACEUTICALS PVT. [WEL23GP] | 250 | 249 | 0 |
| 127 | Wallace Pharma | Wallace | ELDER PHARMACEUTICAL [EBD]; WALLACE PHARMACEUTICAL [WP] | 66 | 64 | 0 |
| 128 | West Coast Pharma | Westcost | WEST COAST PHARMACEUTICALS [WACA21]; WEST-COST PHARMA DERMA DIV [WES DER]; WESTCOST PHARMACEUTICALS [WEST C] | 87 | 89 | 2 |
| 129 | Willcare Life Sciences | Willcare Life Sciences | WILLCARE LIFE SCIENCES [WILCR] | 15 | 15 | 0 |
| 130 | Win Medicare | WIN-MEDICARE | - (no longer in the CRM) | 4 | 4 | - |
| 131 | Wockhardt | Wockhardt | WOCKHARDT PHARMA [WOCK25] | 12 | 11 | 0 |
| 132 | Zydus Cadila Healthcare | Zydus Cadila Healthcare | ZYDUSCADILAHEALTHCARE [ZDC] | 41 | 41 | 0 |

## List 2 - Not in the sheet, but on the website before this change

### 2a. CRM divisions merged into a sheet brand by name (no sheet product codes)

| CRM code | CRM division | Merged into | Products | Active | Examples | Note |
|---|---|---|---|---|---|---|
| INDCH | INDOCO REMEDIES GENRIC LTD | Indoco (**now hidden**, see D3) | 55 | 54 | AGONAC-PLUS TAB; CEPOROCK-200 TAB; CEPOROCK-CV TAB; CHYMOPROVE-AP TAB | Name says Indoco; analyst could not confirm an Indoco generic division |
| KLM | KLM LABORATRIES PVT LTD | KLM LABORATORIES | 26 | 14 | EKRAN AQUA GEL 50GM; EXTEND FORTE KLM TAB; KLM KLIN FASH WASH 100GM; KOJITIN EMULGEL | Sheet tab KLM LABORATORIES has no codes; same company |
| TABLETS | TABLETSINDIA LIMITED | TABLET-INDIA | 10 | 10 | ECOVIVA DROPS 10ML; ECOVIVA DRY SYP; ASTYMIN -C DROPS 15ML; ASTYMIN -FORTE CAPS.2 15 | Sheet tab TABLET-INDIA has no codes; same company |
| MDL | MEDLEY PHARMA | MEDELY | 59 | 1 | ENCARDIL-5MG TAB.; GROMIN-SYP.; MOTINORM-SYP.; MOTINORM-DROPS. | Sheet tab MEDELY has no codes; same company |
| DR | (no name) | Group Pharmaceuticals Limited. | 14 | 1 | SENQUEL 50 GM PASTE; SENQUEL F 50 GM PASTE; SENQUEL AD MOUTH WASH; STOLIN GUM AST | No CRM name; Senquel/Stolin are Group Pharma oral-care brands |
| LUPI GE | LUPIN GENRICES | LUPIN | 6 | 1 | NORMESIS IV 100ML; LUPITUSS SF SYP; EPILAN P TAB; BUDAMATE 400R C | Sheet tab LUPIN has no codes; same company |
| MILEU | GLENMARK MILIEUS | Glenmark | 1 | 1 | MILIXIM 100 MG TAB | New Glenmark division |
| OL CA | EVACARE DIV OLCARE PHARMA | Olcare  Laboratoies | 1 | 1 | CAPITRAX-500 | Olcare division (Evacare) |
| RHONE P | RHONE POULENG GEN | Abbott | 7 | 0 | ASPRO-AQ INJ; KILPANE INJ 1ML; FRULIX  INJ 2ML; FRULIX INJ  1ML | Rhone-Poulenc India -> Nicholas Piramal -> Abbott; all dormant |

### 2b. CRM companies with no brand page that were searchable on the website (now hidden)

These 18 companies are not in the sheet. Their active products (74 in total) could be found with the site search before; the new importer no longer publishes them.

| CRM code | CRM company | Products | Active (were searchable) | Examples | Analyst view |
|---|---|---|---|---|---|
| MAGNIX | MAGNIX HEALTHCARE PVT LTD | 10 | 10 | GLOYIS FACEWASH 100ML; GLOYIS SUNSCREEN 75ML; GLOYIS ULTRA CREAM 15GM; MAG-DSR | Independent company: new brand? |
| TREATPH | TREATMED PHARMACEUTICALS | 10 | 10 | BACTIMUP 10GM; DEZATREAT TAB; DUMED TAB; DUMED OINTMENT 30GM | Independent company: new brand? |
| ALFABIO | ALFA BIOMED INTERNATIONAL LTD. | 10 | 9 | ADNA-FEM TAB; ADNA-MEN TAB; HEMOID TABLET; CANNAACTIVE OIL | Independent company: new brand? |
| EGREG | EGREGORE HEALTHCARE | 9 | 8 | LIZAMONT TAB; NUMOIST LOTION; HB SOFT MOUSTURIGERS; HD SOFT MOSURITERS | Independent company: new brand? |
| MEDIS | SCOT DERMA | 10 | 8 | CURAGLOW TAB; ITRACOT-200 CAP; LULINOX-30 CREAM 30GM; NICOT SERUM 30ML | Independent company: new brand? |
| NEWKOVE | KOVEX LIFE SCIENCES | 8 | 6 | MET-OVEX; CERVIFINE; KO-ENDO; KOFERT-GOLD | Independent company: new brand? |
| ROL | ROLSON PHARMACEUTICAL | 6 | 4 | ROLFEB 40TAB; ROLZOLID 600 TAB; PREDSON 8 MG TAB; ROLCEF 100MG TAB | Independent company: new brand? |
| SALV001 | SALVUS PHARMA | 4 | 3 | HEPAHEAL  TAB; PLACIN SP TAB; REEBO DSR CAP; ZOWER-MV 2 | Independent company: new brand? |
| AVIT | AVITUDE PHARMACEUTICAL PVT.LTD | 3 | 3 | AV FLORA CAP; AV-CEF TAB; AV-FLOXA TAB | Independent company: new brand? |
| AUR | AUREL BIOLIFE | 3 | 3 | SERMON GOLD CAP; ALTAFER-XT TAB; EFROSA-500 CAP | Independent company: new brand? |
| CM | COSME MEDICARE. | 27 | 2 | BUFEX-PLUS-TAB.; BUFEX-KID-TAB.; COFAMOL-SYP.; COSCOPIN  COUGH LINTUS | Cosme Farma group (with CFL, Cosme Healthcare) |
| WY | WYETH | 22 | 2 | WYSOLONE 20MG; WYSOLONE 10MG; WYSOLONE 5MG TAB; OVRAL-L TAB | Wyeth India merged into Pfizer (2014): belongs under Pfizer |
| SGL | (no name) | 39 | 1 | BIO-SUGANRIL-5Mg-TAB.; BIO-SUGANRIL-10Mg TAB.; BIO-SUGANRIL-20Mg-TAB.; BIOZOBID-N-TAB. | No CRM name; analyst: exclude |
| TRNS | TRANSEDE REMEDIES | 27 | 1 | LESIFT 200 TAB; BONLETTE TAB; SPIRON XT TAB; RENZYME SYP | Independent company: new brand? |
| RAULE | RAULETTE FORMULATION | 63 | 1 | RAUCOLD PLUS SYP; KEXONE S375 INJ; KEXONE500INJ; KEXONE 250 INJ | Independent company: new brand? |
| OLES | OLESTRA LIFESCINCES PVT LTD. | 45 | 1 | ALRG-M KID TAB; ALRG-M TAB; AMOXIBID CV 228.5 SYP; AMOXIBID CV625 TAB | Independent company: new brand? |
| AAVIGNA | AAVIGHNA HEALTHLIFE PVT LTD. | 16 | 1 | GV FORLIN -1 TAB; AGER-DSR CAP; ALTIKA-40 TAB; ANTAMOL-P TAB | Independent company: new brand? |
| SMXK | ZUVENTUS | 25 | 1 | BOOSTALIV SYP.150ML; CORTIMAX SUSP.30ML; AZITUS XL 200 SUSP.30ML; AZITUS-XL 100 SUSP.30ML | Emcure subsidiary: belongs under Emcure |

## List 3 - In the CRM, not in the sheet, never on the website

GIFT, GIFT 2 and OLD N STOPPED are blocked (`excludeCompanies`, not medicines). The companies below have no stock, MRP or trade rate for any product, and stay hidden unless you add them:

SUPERLATIVE HEALTHCARE PVT.LTD [12SHS] (132); RANBAXY PHARMACEUTICALS LTD. [RNB] (114); (no name) [GEN] (102); GUJARAT TERCE LABORATORIES LTD [GTL] (101); REXCEL PHARMACEUTICALS [REX] (62); SUNRISE REMEDIES PVT LTD [SNP] (62); CFL PHARMA LTD. [CFL] (52); STANCARE PHARMA LTD. [STC] (51); SALUD CARE PVT LTD [SLD] (50); COSME HEALTHCARE [COS] (49); VASU ORGANICS PVT LTD [VASU] (49); BLUEPHARMACHEM PVT LTD [BLP] (44); (no name) [UNC] (40); ACCURATE PHARMACEUTICALS [ACCU] (39); REXTAR [RXT] (38); (no name) [PS] (37); NEVAN PHARMACEUTICAL LLP [NVN] (35); (no name) [CBG] (31); RANBAXY CV.DIV. [RCV.] (31); SUNRISE REMEDIES PVT AHMBEDABA [SUND] (30); ROYAL SAPPHIRE REMEDIES [ROYA0] (30); AFIVE PHARMACEUTICALS [AFIVE] (29); ZOTA PHARMACEUTICALS [ZTA] (29); ELI-LILLY  COMP.IND.PVT.LTD. [ELL] (27); ARNEE LIFESCIENCES LLP [ARNEE] (27); RANBAXY C.V.DIVISION. [RCV] (25); KAUSHIKH THERAPUTICS [KT] (25); NICK PHARMACETICAL [NICK] (24); DAKSH PHARMACEUTICAL [DAKSH] (23); ARICO LIFE SCIENCE [ARICO] (23); PRASHIL PHARMACEUTICALS [PRAS] (22); ARBRO PHARMACEUTICALS LTD [APL] (21); BIRLA LIFESCINCE LTD. [BIR] (21); MAS HELATHCARE PVT LTD [MAS] (21); NYALKARAN PHARMA PVT LTD [NYAL25] (21); (no name) [RPGS] (20); MORAL PHARMACEUTICAL PVT LTD [MOR] (20); CLARISEL HEALTHCARE PVT LTD [CLARISE] (20); ZINVIN HEALTHCARE PVT.LTD. [ZVH] (19); PARENTRAL DRUD PVT LTD. [PDPL] (18); BACT INDIA. [BACT] (18); METLAR FORMULATION [META] (18); CROSLANDS [CRL] (16); KEDIA HOUSE OF MEDICINES LTD. [KDC] (16); MYLAN PHARMACEUTIALS PVT.LTD. [MYLA0] (16); (no name) [SPPL] (15); VALIANT PHARMA [VLT] (15); WONRICH PHARMACEUTICAL PVT LTD [WON RIE] (15); AGLOWMED [AGMD] (14); MAGMA PHARMACEUTICALS [MAGNA] (14); KEE PHARMA LTD. [KPCL] (14); SANDIAZ LAB PVT..LTD. [SLPVT] (14); (no name) [RPGA] (13); BAXTON PHARMACIA PVT LTD. [BXT] (13); YONTUS HEALTHCARE PVT LTD. [YONTUS] (13); INDOPRIDE HEALTH PVT.LTD. [INDP] (12); NYALKARAN PHARMA PVT. LTD 2 [NYAL0] (12); CFL LUNDBECK DIVISION [CLD] (11); SYNTHIKO FORMULATION PHARMA P [SYNT] (11); IGNIVA MARETING PVT.LTD. [IGNIVA1] (11); ASTER MEDIPHARMA PVT LTD. [ASTER] (10); AUROPHARMA LIMITED [AURUPHA] (10); KEDIA PHARMA DIV [KEDIA] (9); JANUS PHARMA [JNS] (8); RANBAXY OTC DIVISION [ROTC] (7); LYKA LABS LTD. [LYKA] (7); CHANDRA BHAGAT PHARMA PVT LTD [CBC] (7); (no name) [CPI] (4); KEN PHARMA D [KMKL] (4); ORAMS HEALTHCARE. [ORAM] (3); (no name) [TSD] (2); (no name) [HIM] (2); (no name) [RPD] (2); PANACEA BIOTEC [PB] (2); N  G FORMULATIONS [N&GBHL] (2); VIBCARE PHARMA [VIB] (2); (no name) [STL] (1); (no name) [HMR] (1); COSME FARMA LABS.LTD. [CFLL] (1); GCW ENTERPRISES [GC] (1); AXON PHARMA. [AXN] (1); (no name) [KAN] (1); REGOSHINE HEALTHCARE PVT LTD [RHGS] (1); OPTHO PHARMA [OPTH0] (1)


## Sheet data issues found (for whoever keeps the sheet)

- **One code, two products:** some codes are used for two different products in the same tab, e.g. CMN02 for DYTOR PLUS 10 and 5, CNM23698 for THYROX-75 and -50, and MPK001 for EVION-400 and -600. The website shows the CRM's product for each code.
- **Wrong strength:** about 20 rows name a different strength than their code's CRM product, e.g. TSM23 TAXIMAX-750 where the CRM has 1500.
- **No code:** 481 rows have no CRM code.
  - **157 rows** are in the 21 tabs whose company is no longer in the CRM (CIPLA, Macleods, Sun, Alembic and others). Those pages keep their last product list.
  - **324 rows** are in brands the CRM still carries (see D5).
