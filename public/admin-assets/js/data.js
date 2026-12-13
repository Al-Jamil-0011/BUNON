/* BUNON Admin — sample data.
   Mirrors the storefront's src/data/*.ts files (products, collections, promotions, site, content).
   In production these objects come from the API / database instead of this seed. */
const uid=()=>Math.random().toString(36).slice(2,8);
const pad=n=>String(n).padStart(2,'0');
const DAY=864e5;
const localDay=d=>{d=new Date(d);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
/* ---------------- seed data (mirrors the storefront's src/data files) ---------------- */
function seed(){
 const palette={ivory:['Ivory','#EFE8DA'],white:['White','#FAF9F6'],sand:['Sand','#D6C3A3'],stone:['Stone Grey','#A9A69E'],forest:['Forest','#183B32'],olive:['Olive','#6B6A45'],charcoal:['Charcoal','#3A3B3A'],ink:['Ink Black','#171A18'],midnight:['Midnight','#1E2633'],brass:['Antique Brass','#B59A70'],maroon:['Maroon','#5A1E24'],mustard:['Mustard','#C9A13B'],pearl:['Pearl White','#F2EFE8'],saffron:['Saffron','#D9822B'],mist:['Mist Blue','#A9B7BF']};
 const P=[
 ['p01','Ivory Jacquard Panjabi','আইভরি জ্যাকার্ড পাঞ্জাবি',5890,0,['ivory','sand'],'Jacquard','Regular fit','Festive Edit',['festive','signature','new-arrivals'],{S:6,M:9,L:3,XL:5,XXL:0},'A tonal woven jacquard with a soft sheen, finished with a clean band collar.','নরম দীপ্তির টোনাল জ্যাকার্ড, পরিচ্ছন্ন ব্যান্ড কলার।'],
 ['p02','Maroon Silk-Blend Panjabi','মেরুন সিল্ক-ব্লেন্ড পাঞ্জাবি',6490,7490,['maroon','forest'],'Silk Blend','Tailored fit','Signature',['signature','festive'],{S:4,M:7,L:3,XL:4,XXL:2},'Deep maroon silk blend with tonal embroidery and a fluid drape.','গাঢ় মেরুন সিল্ক ব্লেন্ড, টোনাল এমব্রয়ডারি।'],
 ['p03','Sand Linen-Blend Panjabi','স্যান্ড লিনেন-ব্লেন্ড পাঞ্জাবি',4290,0,['sand','ivory','stone'],'Linen Blend','Relaxed fit','New Arrival',['everyday','new-arrivals'],{S:8,M:12,L:10,XL:6,XXL:3},'Breathable linen blend in a warm sand tone with a relaxed cut.','উষ্ণ স্যান্ড টোনে আরামদায়ক লিনেন ব্লেন্ড।'],
 ['p04','Charcoal Cotton Panjabi','চারকোল কটন পাঞ্জাবি',3490,0,['charcoal','white','olive'],'Cotton','Regular fit','',['everyday'],{S:10,M:14,L:12,XL:8,XXL:4},'Everyday cotton in a deep charcoal with tonal buttons.','গাঢ় চারকোল রঙের প্রতিদিনের সুতি।'],
 ['p05','Off-White Khadi Panjabi','অফ-হোয়াইট খাদি পাঞ্জাবি',3990,4500,['ivory'],'Khadi','Relaxed fit','',['everyday'],{S:0,M:5,L:6,XL:4,XXL:2},'Hand-feel khadi with natural slub texture.','প্রাকৃতিক টেক্সচারের হাতে-বোনা খাদি।'],
 ['p06','Mustard Textured Panjabi','মাস্টার্ড টেক্সচার্ড পাঞ্জাবি',3790,0,['mustard','olive'],'Cotton','Regular fit','',['everyday'],{S:5,M:6,L:6,XL:3,XXL:1},'A textured cotton in warm mustard for daytime gatherings.','দিনের আয়োজনে উষ্ণ মাস্টার্ড টেক্সচার্ড সুতি।'],
 ['p07','Midnight Jacquard Panjabi','মিডনাইট জ্যাকার্ড পাঞ্জাবি',5290,6290,['midnight','ink'],'Jacquard','Tailored fit','Limited',['festive'],{S:2,M:4,L:2,XL:1,XXL:0},'Midnight jacquard with a quiet geometric weave.','নিভৃত জ্যামিতিক বুননের মিডনাইট জ্যাকার্ড।'],
 ['p08','Pearl Linen-Blend Panjabi','পার্ল লিনেন-ব্লেন্ড পাঞ্জাবি',4490,5200,['pearl','stone'],'Linen Blend','Relaxed fit','',['everyday'],{S:6,M:8,L:7,XL:5,XXL:2},'Pearl-white linen blend that breathes through long days.','দীর্ঘ দিনের জন্য আরামদায়ক পার্ল লিনেন।'],
 ['p09','Classic White Cotton Panjabi','ক্লাসিক হোয়াইট কটন পাঞ্জাবি',2990,0,['white','ivory'],'Cotton','Regular fit','',['everyday'],{S:12,M:18,L:15,XL:10,XXL:6},'The essential white Panjabi in soft combed cotton.','নরম কম্বড কটনের অপরিহার্য সাদা পাঞ্জাবি।'],
 ['p10','Saffron Embroidered Panjabi','স্যাফরন এমব্রয়ডারড পাঞ্জাবি',6790,7990,['saffron','brass'],'Silk Blend','Tailored fit','Festive Edit',['festive','signature'],{S:1,M:2,L:3,XL:2,XXL:0},'Saffron silk blend with hand-finished embroidery.','হাতে ফিনিশ করা এমব্রয়ডারির স্যাফরন সিল্ক।'],
 ['p11','Ink Black Panjabi','ইঙ্ক ব্ল্যাক পাঞ্জাবি',3190,3690,['ink','charcoal'],'Cotton','Regular fit','',['everyday'],{S:7,M:9,L:8,XL:6,XXL:3},'A deep ink-black cotton with a crisp band collar.','ক্রিস্প ব্যান্ড কলারের গাঢ় কালো সুতি।'],
 ['p12','Mist Blue Linen Panjabi','মিস্ট ব্লু লিনেন পাঞ্জাবি',4190,0,['mist','white'],'Linen Blend','Relaxed fit','New Arrival',['everyday','new-arrivals'],{S:4,M:6,L:5,XL:3,XXL:0},'Cool mist-blue linen for warm afternoons.','উষ্ণ বিকেলের জন্য শীতল মিস্ট ব্লু লিনেন।']];
 const defFaq=()=>[{q_en:'Is this true to size?',q_bn:'সাইজ কি স্ট্যান্ডার্ড?',a_en:'Yes — choose your usual size. See the size guide for measurements.',a_bn:'হ্যাঁ — আপনার স্বাভাবিক সাইজ নিন। মাপের জন্য সাইজ গাইড দেখুন।'},{q_en:'Can I exchange the size?',q_bn:'সাইজ পরিবর্তন করা যাবে?',a_en:'Unworn pieces with tags can be exchanged within 7 days.',a_bn:'ট্যাগসহ অব্যবহৃত পোশাক ৭ দিনের মধ্যে পরিবর্তন করা যাবে।'}];
 const products=P.map((r,i)=>({id:r[0],sku:'BN-PJ-'+String(i+1).padStart(3,'0'),name_en:r[1],name_bn:r[2],short_en:r[11],short_bn:r[12],price:r[3],compare:r[4]||'',colors:r[5],fabric:r[6],fit:r[7],badge:r[8],cat:'panjabi',colls:r[9],stock:r[10],published:true,
  images:[{tone:palette[r[5][0]][1],label:'সামনের ছবি'},{tone:palette[r[5][0]][1],label:'পেছন / পাশ'},{tone:palette[r[5][1]||r[5][0]][1],label:'কাপড়ের ক্লোজ-আপ'}],
  desc_en:r[11]+' Designed for evening gatherings and festive mornings alike.',desc_bn:r[12],faq:defFaq(),added:'2026-'+(i<6?'11':'10')+'-'+pad(28-i*2)}));
 const scene=(t,l)=>({tone:t,label:l,scene:true});
 const s={
  palette,
  hero:{interval:6,transition:'fade',overlay:45,slides:[
   {id:uid(),type:'video',media:{...scene('#2d3a33','hero-bunon.mp4 (বর্তমান ভিডিও)'),video:true},on:true,kicker_en:'The Festive Edit',kicker_bn:'উৎসব সংগ্রহ',lines_en:'Rooted in\nTradition.\nRefined for\nToday.',lines_bn:'ঐতিহ্যে\nশেকড়।\nআধুনিকতায়\nপরিশীলিত।',body_en:'Discover contemporary elegance through thoughtfully presented fashion.',body_bn:'যত্নে উপস্থাপিত পোশাকে আবিষ্কার করুন সমকালীন আভিজাত্য।',cta1_en:'Explore Collection',cta1_bn:'কালেকশন দেখুন',cta1_href:'/shop',cta2_en:'Discover BUNON',cta2_bn:'বুনন সম্পর্কে',cta2_href:'/our-story'},
   {id:uid(),type:'image',media:scene('#5a1e24','wedding-season.jpg'),on:true,kicker_en:'Wedding Season',kicker_bn:'বিয়ের মৌসুম',lines_en:'Woven for\nGatherings.',lines_bn:'আয়োজনের জন্য\nবোনা।',body_en:'Signature silk and jacquard weaves for winter celebrations.',body_bn:'শীতের উৎসবের জন্য সিগনেচার সিল্ক ও জ্যাকার্ড।',cta1_en:'Explore Signature',cta1_bn:'সিগনেচার দেখুন',cta1_href:'/collections/signature',cta2_en:'',cta2_bn:'',cta2_href:''}]},
  campaign:{on:true,side:'right',kicker_en:'Campaign',kicker_bn:'ক্যাম্পেইন',title_en:'Quiet Festivity',title_bn:'নিভৃত উৎসব',body_en:'Soft ivories, deep forest and the gentle sheen of jacquard — a wardrobe for gatherings that matter.',body_bn:'নরম আইভরি, গাঢ় সবুজ আর জ্যাকার্ডের মৃদু দীপ্তি — গুরুত্বপূর্ণ আয়োজনের পোশাক।',cta_en:'Shop the Festive Edit',cta_bn:'উৎসব সংগ্রহ দেখুন',href:'/collections/festive',image:scene('#3a3b3a','campaign.jpg')},
  priv:{kicker_en:'Curated offers',kicker_bn:'বাছাই করা অফার',title_en:'Thoughtful privileges',title_bn:'বিশেষ সুবিধা',cards:[
   {kicker_en:'Everyday Edit',kicker_bn:'প্রতিদিনের সংগ্রহ',title_en:'Under ৳5,000',title_bn:'৳৫,০০০-এর নিচে',desc_en:'Breathable cotton, khadi & linen weaves calibrated for daily ease.',desc_bn:'প্রতিদিনের আরামের জন্য সুতি, খাদি ও লিনেন।',cta_en:'Browse under ৳5,000',cta_bn:'৳৫,০০০-এর নিচে দেখুন',href:'/shop?price=u3500,3500-5000'},
   {kicker_en:'Seasonal Edit',kicker_bn:'মৌসুমি সংগ্রহ',title_en:'Up to 20% off',title_bn:'২০% পর্যন্ত ছাড়',desc_en:'Limited markdowns on selected festive jacquard and silk-blend pieces.',desc_bn:'নির্বাচিত জ্যাকার্ড ও সিল্ক-ব্লেন্ডে সীমিত ছাড়।',cta_en:'View on-offer pieces',cta_bn:'অফারের পোশাক দেখুন',href:'/shop?offer=1'},
   {kicker_en:'The House Edit',kicker_bn:'হাউস এডিট',title_en:'All privileges',title_bn:'সব সুবিধা',desc_en:'Every active seasonal code, bundle privilege & flash offer in one ledger.',desc_bn:'সব সক্রিয় কোড, বান্ডেল ও ফ্ল্যাশ অফার এক জায়গায়।',cta_en:'View all offers',cta_bn:'সব অফার দেখুন',href:'/offers'}],
   bundle:{on:true,minQty:2,pct:10,kicker_en:'Wardrobe Pairing',kicker_bn:'জুটির সংগ্রহ',body_en:'Pair any two pieces across our collection — the pairing privilege applies automatically in your bag.',body_bn:'যেকোনো দুটি পাঞ্জাবি একসাথে ব্যাগে নিলেই স্বয়ংক্রিয়ভাবে বান্ডেল ছাড় যুক্ত হবে।',cta_en:'Add duo to bag',cta_bn:'দুটি ব্যাগে যোগ করুন'}},
  sections:[['hero','হিরো স্লাইডার',1],['festiveBanner','উৎসব অফার ব্যানার',1],['featured','ফিচার্ড কালেকশন',1],['newArrivals','নতুন আগমন',1],['signature','সিগনেচার কালেকশন',1],['story','গল্প (এডিটোরিয়াল)',1],['campaign','ক্যাম্পেইন সেকশন',1],['discovery','পাঞ্জাবি খুঁজুন',1],['offers','বিশেষ সুবিধা ও বান্ডেল',1],['craft','বুননের মান',1]].map(r=>({key:r[0],label:r[1],on:!!r[2]})),
  categories:[
   {id:'panjabi',en:'Panjabi',bn:'পাঞ্জাবি',status:'live'},
   {id:'shirts',en:'Shirts',bn:'শার্ট',status:'soon'},
   {id:'polos',en:'Polos',bn:'পোলো',status:'soon'},
   {id:'tshirts',en:'T-Shirts',bn:'টি-শার্ট',status:'soon'},
   {id:'accessories',en:'Accessories',bn:'অ্যাক্সেসরিজ',status:'soon'}],
  collections:[
   {slug:'festive',name_en:'The Festive Edit',name_bn:'উৎসব সংগ্রহ',kicker_en:'Jacquard & Silk Blend',kicker_bn:'জ্যাকার্ড ও সিল্ক ব্লেন্ড',desc_en:'Tonal jacquards and gentle lustres for celebrations, weddings and Eid mornings.',desc_bn:'উৎসব, বিয়ে আর ঈদের সকালের জন্য টোনাল জ্যাকার্ড ও মৃদু দীপ্তি।',image:scene('#24302c','festive-jacquard.jpg'),home:true,auto:false},
   {slug:'everyday',name_en:'Everyday Cotton',name_bn:'প্রতিদিনের সুতি',kicker_en:'Cotton · Linen · Khadi',kicker_bn:'সুতি · লিনেন · খাদি',desc_en:'Breathable fabrics and relaxed cuts — Panjabi for the way you live every day.',desc_bn:'আরামদায়ক কাপড় ও সহজ কাট — প্রতিদিনের পাঞ্জাবি।',image:scene('#6b6a45','everyday-cotton.jpg'),home:true,auto:false},
   {slug:'signature',name_en:'Signature Silk Blend',name_bn:'সিগনেচার সিল্ক ব্লেন্ড',kicker_en:'The BUNON signature',kicker_bn:'বুননের স্বাক্ষর',desc_en:'Our most refined pieces: fluid silk blends, tailored lines, considered details.',desc_bn:'আমাদের সবচেয়ে পরিশীলিত পোশাক: সিল্ক ব্লেন্ড ও টেইলর্ড কাট।',image:scene('#5a1e24','signature-silk.jpg'),home:true,auto:false},
   {slug:'new-arrivals',name_en:'New Arrivals',name_bn:'নতুন আগমন',kicker_en:'Fresh from the loom',kicker_bn:'তাঁত থেকে সদ্য',desc_en:'The newest pieces for the season.',desc_bn:'এই মৌসুমের সর্বশেষ সংযোজন।',image:scene('#b59a70','new-arrivals.jpg'),home:false,auto:true}],
  filters:{
   fabric:{on:true,items:['Cotton','Linen Blend','Khadi','Jacquard','Silk Blend']},
   color:{on:true,items:[{l:'Ivory & White',h:'#EFE8DA'},{l:'Sand & Earth',h:'#D6C3A3'},{l:'Forest & Olive',h:'#183B32'},{l:'Maroon',h:'#5A1E24'},{l:'Blue',h:'#A9B7BF'},{l:'Charcoal & Black',h:'#2A2C2B'}]},
   price:{on:true,items:[{l:'Under ৳3,500',min:0,max:3499},{l:'৳3,500 – ৳5,000',min:3500,max:5000},{l:'৳5,000 – ৳7,000',min:5000,max:7000},{l:'Over ৳7,000',min:7001,max:''}]},
   size:{on:true,items:['S','M','L','XL','XXL']},
   extra:{inStock:true,onOffer:true},
   sort:[['featured','Featured',1],['newest','Newest',1],['discount-desc','Discount: high to low',1],['price-asc','Price: low to high',1],['price-desc','Price: high to low',1]].map(r=>({id:r[0],l:r[1],on:!!r[2]}))},
  products,
  promos:[
   {id:uid(),type:'coupon',code:'BUNON10',title_en:'Welcome Privilege — 10% off',title_bn:'স্বাগত সুবিধা — ১০% ছাড়',sub_en:'Valid on your first BUNON order over ৳2,500.',sub_bn:'৳২,৫০০+ প্রথম অর্ডারে প্রযোজ্য।',dtype:'percent',value:10,min:2500,start:'2026-10-01T00:00',end:'2027-02-01T23:59',active:true,scope:'all',scopeColls:['festive'],scopeCats:[],scopeProducts:[],limit:'',once:true,showOffers:true,popup:true},
   {id:uid(),type:'coupon',code:'BIJOY15',title_en:'Victory Day — 15% off',title_bn:'বিজয় দিবস — ১৫% ছাড়',sub_en:'15% off forest & maroon pieces on orders over ৳3,000.',sub_bn:'৳৩,০০০+ অর্ডারে সবুজ ও মেরুন পাঞ্জাবিতে ১৫% ছাড়।',dtype:'percent',value:15,min:3000,start:'2026-12-10T00:00',end:'2026-12-20T23:59',active:true,scope:'products',scopeColls:['festive'],scopeCats:[],scopeProducts:['p02','p07','p11'],limit:300,once:true,showOffers:true,popup:false},
   {id:uid(),type:'coupon',code:'SILK1000',title_en:'Signature Silk Privilege — ৳1,000 off',title_bn:'সিগনেচার সিল্ক — ৳১,০০০ ছাড়',sub_en:'Flat ৳1,000 savings on orders of ৳6,000 or more.',sub_bn:'৳৬,০০০+ অর্ডারে সরাসরি ৳১,০০০ ছাড়।',dtype:'flat',value:1000,min:6000,start:'2026-11-01T00:00',end:'2027-01-31T23:59',active:true,scope:'collection',scopeColls:['signature'],scopeCats:[],scopeProducts:[],limit:'',once:false,showOffers:true,popup:false},
   {id:uid(),type:'coupon',code:'EID20',title_en:'Eid Patron — 20% off',title_bn:'ঈদ সুবিধা — ২০% ছাড়',sub_en:'Enjoy 20% off wardrobe orders over ৳9,000.',sub_bn:'৳৯,০০০+ অর্ডারে ২০% ছাড়।',dtype:'percent',value:20,min:9000,start:'2027-02-15T00:00',end:'2027-03-15T23:59',active:true,scope:'all',scopeColls:['festive'],scopeCats:[],scopeProducts:[],limit:'',once:false,showOffers:true,popup:false},
   {id:uid(),type:'banner',code:'',title_en:'The Eid Edit — up to 20% off crafted pieces.',title_bn:'ঈদ এডিট — নির্বাচিত পাঞ্জাবিতে ২০% পর্যন্ত ছাড়।',sub_en:'Considered jacquard, breathable linen blends and silk finishes.',sub_bn:'জ্যাকার্ড, লিনেন ব্লেন্ড ও সিল্কের নির্বাচিত সংগ্রহ।',dtype:'percent',value:20,min:'',start:'2026-12-01T00:00',end:'2027-01-31T23:59',active:true,scope:'collection',scopeColls:['festive'],scopeCats:[],scopeProducts:[],limit:'',once:false,showOffers:true,popup:false,image:scene('#183b32','festive-banner.jpg'),cta_en:'View Offers',cta_bn:'অফার দেখুন',href:'/offers'},
   {id:uid(),type:'coupon',code:'LOOM15',title_en:'Autumn Loom Early Access',title_bn:'শরৎ তাঁত — আগাম সুবিধা',sub_en:'Seasonal early access window has closed.',sub_bn:'মৌসুমি সুবিধার সময় শেষ।',dtype:'percent',value:15,min:3000,start:'2026-09-01T00:00',end:'2026-10-15T23:59',active:true,scope:'all',scopeColls:['festive'],scopeCats:[],scopeProducts:[],limit:'',once:false,showOffers:false,popup:false}],
  settings:{inside:80,outside:150,express:200,expressOn:true,free:5000,freeOn:true,cod:true,online:false,lowStock:3,exchangeDays:7,
   services:[{t_en:'Cash on Delivery',t_bn:'ক্যাশ অন ডেলিভারি',b_en:'Pay when your order arrives.',b_bn:'পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন।'},{t_en:'Nationwide Delivery',t_bn:'সারাদেশে ডেলিভারি',b_en:'Delivered to every district.',b_bn:'দেশের প্রতিটি জেলায় ডেলিভারি।'},{t_en:'Easy Exchange',t_bn:'সহজ সাইজ পরিবর্তন',b_en:'Size exchange on unworn pieces.',b_bn:'অব্যবহৃত পোশাকে সাইজ পরিবর্তন।'}]},
  story:{heroImage:scene('#6b5a45','our-story-hero.jpg'),kicker_en:'Our Story',kicker_bn:'আমাদের গল্প',titleA_en:'BUNON — ',titleA_bn:'বুনন — ',titleB_en:'The Art of Weaving Style.',titleB_bn:'আভিজাত্যের শিল্পিত বুনন।',
   home_kicker_en:'বুনন — to weave',home_kicker_bn:'বুনন — বোনা',home_statement_en:'Every thread is a decision. Every garment, a quiet conversation between tradition and the way we live now.',home_statement_bn:'প্রতিটি সুতা একটি সিদ্ধান্ত। প্রতিটি পোশাক ঐতিহ্য আর আজকের জীবনের এক নিভৃত কথোপকথন।',home_image:scene('#b59a70','story-weave.jpg'),
   chapters:[
    {id:uid(),kicker_en:'The name',kicker_bn:'নামকরণ',title_en:'বুনন — to weave.',title_bn:'বুনন — যত্নে গড়ে তোলা।',body_en:'Weaving is patient work: thread by thread, over and under, until something whole appears. We chose the word because it describes how we want to build BUNON — deliberately, one considered piece at a time.',body_bn:'বুনন মানে ধৈর্য ধরে সুতায় সুতায় এক পরিপূর্ণ অবয়ব গড়ে তোলা। ঠিক এই চিন্তাধারা থেকেই আমাদের নাম ‘বুনন’।',image:scene('#8a7148','chapter-name.jpg')},
    {id:uid(),kicker_en:'The garment',kicker_bn:'পোশাক',title_en:'Beginning with the Panjabi.',title_bn:'পাঞ্জাবি দিয়েই আমাদের সূচনা।',body_en:'The Panjabi is worn at the moments that matter — Eid mornings, weddings, Fridays, family gatherings.',body_bn:'ঈদের সকাল, বিয়ে, জুমার দিন কিংবা পারিবারিক আড্ডা — আমাদের সবচেয়ে সুন্দর মুহূর্তগুলোর সঙ্গী পাঞ্জাবি।',image:scene('#24302c','chapter-garment.jpg')},
    {id:uid(),kicker_en:'The approach',kicker_bn:'দৃষ্টিভঙ্গি',title_en:'Contemporary, never costume.',title_bn:'সমকালীন, কখনোই সাজানো নয়।',body_en:'Clean lines, quiet colours and honest fabrics. Pieces that feel rooted in tradition and still belong in the way we live today.',body_bn:'পরিচ্ছন্ন কাট, শান্ত রং আর সৎ কাপড় — ঐতিহ্যে প্রোথিত, আজকের জীবনে মানানসই।',image:scene('#3a3b3a','chapter-approach.jpg')}]},
  footer:{email:'hello@bunon.com.bd',phone:'+880 1700-000000',phone2:'',address_en:'House 12, Road 5, Dhanmondi, Dhaka 1205',address_bn:'বাড়ি ১২, রোড ৫, ধানমন্ডি, ঢাকা ১২০৫',map:'https://maps.google.com/?q=Dhanmondi+Dhaka',hours_en:'Sat – Thu, 10am – 8pm',hours_bn:'শনি – বৃহস্পতি, সকাল ১০টা – রাত ৮টা',
   social:[{net:'Facebook',url:'https://facebook.com/bunon',on:true},{net:'Instagram',url:'https://instagram.com/bunon',on:true},{net:'YouTube',url:'https://youtube.com/@bunon',on:true},{net:'LinkedIn',url:'https://linkedin.com/company/bunon',on:true},{net:'WhatsApp',url:'8801700000000',on:true}],
   chat:{waOn:true,wa:'8801700000000',waMsg:'Hello BUNON, I would like some help.',msOn:true,ms:'bunon.bd'},
   pages:{
    shipping:{label:'শিপিং তথ্য',title_en:'Shipping information',title_bn:'শিপিং তথ্য',intro_en:'How delivery works at BUNON.',intro_bn:'বুননে ডেলিভারি যেভাবে কাজ করে।',sections:[{h_en:'Delivery areas',h_bn:'ডেলিভারি এলাকা',b_en:'We deliver to all 64 districts of Bangladesh through courier partners.',b_bn:'কুরিয়ার পার্টনারের মাধ্যমে দেশের ৬৪ জেলায় ডেলিভারি।'},{h_en:'Order confirmation',h_bn:'অর্ডার কনফার্মেশন',b_en:'After you order, our team may call to confirm details before dispatch.',b_bn:'অর্ডারের পর পাঠানোর আগে আমাদের টিম ফোনে নিশ্চিত করতে পারে।'}]},
    returns:{label:'রিটার্ন ও এক্সচেঞ্জ',title_en:'Returns & exchange',title_bn:'রিটার্ন ও এক্সচেঞ্জ',intro_en:'Our policy for exchanges and returns.',intro_bn:'পরিবর্তন ও ফেরতের নীতিমালা।',sections:[{h_en:'Size exchange',h_bn:'সাইজ পরিবর্তন',b_en:'Unworn pieces with original tags may be exchanged for a different size, subject to availability.',b_bn:'অব্যবহৃত, ট্যাগসহ পোশাক স্টক থাকা সাপেক্ষে অন্য সাইজে পরিবর্তন করা যাবে।'},{h_en:'Not eligible',h_bn:'যা প্রযোজ্য নয়',b_en:'Worn, washed or altered items, and items without original tags.',b_bn:'ব্যবহৃত, ধোয়া বা অল্টার করা পোশাক এবং ট্যাগ ছাড়া পোশাক।'}]},
    privacy:{label:'প্রাইভেসি পলিসি',title_en:'Privacy policy',title_bn:'গোপনীয়তা নীতি',intro_en:'How BUNON handles personal information.',intro_bn:'বুনন কীভাবে ব্যক্তিগত তথ্য ব্যবহার করে।',sections:[{h_en:'What we collect',h_bn:'আমরা যা সংগ্রহ করি',b_en:'Name, phone number, email (optional) and delivery address.',b_bn:'নাম, ফোন নম্বর, ইমেইল (ঐচ্ছিক) ও ডেলিভারি ঠিকানা।'}]},
    terms:{label:'শর্তাবলি',title_en:'Terms & conditions',title_bn:'শর্তাবলি',intro_en:'Terms for using the BUNON website.',intro_bn:'বুনন ওয়েবসাইট ব্যবহারের শর্ত।',sections:[{h_en:'Products & pricing',h_bn:'পণ্য ও মূল্য',b_en:'Prices are shown in Bangladeshi Taka (৳).',b_bn:'সব মূল্য বাংলাদেশি টাকায় (৳) দেখানো হয়।'}]}},
   faqs:[{g_en:'Orders & payment',g_bn:'অর্ডার ও পেমেন্ট',items:[{q_en:'How do I place an order?',q_bn:'কীভাবে অর্ডার করব?',a_en:'Add pieces to your bag, open the bag and choose “Proceed to checkout”.',a_bn:'পছন্দের পোশাক ব্যাগে যোগ করে “চেকআউট” চাপুন।'},{q_en:'Which payment methods do you accept?',q_bn:'কোন পেমেন্ট পদ্ধতি আছে?',a_en:'Cash on Delivery. Online payment is coming soon.',a_bn:'ক্যাশ অন ডেলিভারি। অনলাইন পেমেন্ট শীঘ্রই আসছে।'}]},{g_en:'Delivery',g_bn:'ডেলিভারি',items:[{q_en:'Where do you deliver?',q_bn:'কোথায় ডেলিভারি দেন?',a_en:'Across Bangladesh. Charges are shown at checkout.',a_bn:'সারা বাংলাদেশে। চার্জ চেকআউটে দেখানো হয়।'}]}]},
  notify:{email:'orders@bunon.com.bd',provider:'gmail',connected:false,onNew:true,onDaily:false,onCustomer:false,cc:'',subject:'নতুন অর্ডার {id} — {total}'},
  popup:{on:true,delay:6,freq:'interval',interval:15,pages:'all',rotate:true,mobile:true,items:[
   {id:uid(),on:true,image:{tone:'#183b32',label:'welcome-offer.jpg',scene:true},kicker_en:'A quiet welcome',kicker_bn:'আন্তরিক স্বাগতম',title_en:'10% off your first Panjabi',title_bn:'প্রথম পাঞ্জাবিতে ১০% ছাড়',body_en:'A quiet welcome from our Dhaka loom. Apply at checkout on orders over ৳2,500.',body_bn:'৳২,৫০০+ অর্ডারে চেকআউটে কোডটি ব্যবহার করুন।',code:'BUNON10',cta_en:'Shop the collection',cta_bn:'কালেকশন দেখুন',href:'/shop',start:'2026-10-01T00:00',end:'2027-02-01T23:59'},
   {id:uid(),on:true,image:{tone:'#5a1e24',label:'victory-day.jpg',scene:true},kicker_en:'Victory Day Edit',kicker_bn:'বিজয়ের বুনন',title_en:'15% off forest & maroon weaves',title_bn:'সবুজ ও মেরুনে ১৫% ছাড়',body_en:'Woven with pride — on orders over ৳3,000.',body_bn:'গর্বের বুনন — ৳৩,০০০+ অর্ডারে।',code:'BIJOY15',cta_en:'Shop Victory Edit',cta_bn:'বিজয়ের কালেকশন',href:'/shop?color=forest,red',start:'2026-12-10T00:00',end:'2026-12-20T23:59'},
   {id:uid(),on:false,image:{tone:'#3a3b3a',label:'wedding-season.jpg',scene:true},kicker_en:'New arrivals',kicker_bn:'নতুন আগমন',title_en:'The Wedding Season edit is here',title_bn:'বিয়ের মৌসুমের সংগ্রহ এসে গেছে',body_en:'Signature silk & jacquard for winter celebrations.',body_bn:'শীতের উৎসবের জন্য সিগনেচার সিল্ক ও জ্যাকার্ড।',code:'',cta_en:'Explore Signature',cta_bn:'সিগনেচার দেখুন',href:'/collections/signature',start:'2026-12-01T00:00',end:'2027-01-31T23:59'}]},
  profile:{name:'Rashedul',email:'admin@bunon.com.bd',phone:'+880 1700-000000',role:'মালিক (Owner)',avatar:null,lang:'bn'},
  team:[{name:'Order Manager',email:'orders@bunon.com.bd',role:'manager'},{name:'Content Editor',email:'content@bunon.com.bd',role:'editor'}],
  orders:[]
 };
 s.orders=genOrders(s);
 return s;
}
function rng(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const NAMES=['Tanvir Ahmed','Rafiul Islam','Sabbir Hossain','Mahmudul Hasan','Arif Rahman','Nafis Chowdhury','Imran Kabir','Shafiq Uddin','Fahim Reza','Rakib Hasan','Jubayer Alam','Sakib Mahmud','Ashik Iqbal','Mehedi Hasan','Nayeem Khan','Tahsin Ahmed','Ridwan Karim','Zahid Hasan'];
const PLACES=[['Dhaka','Dhanmondi'],['Dhaka','Gulshan'],['Dhaka','Mirpur'],['Dhaka','Uttara'],['Dhaka','Banani'],['Dhaka','Mohammadpur'],['Dhaka','Bashundhara'],['Chattogram','Agrabad'],['Sylhet','Zindabazar'],['Gazipur','Tongi'],['Narayanganj','Sadar'],['Rajshahi','Shaheb Bazar'],['Khulna','Sonadanga'],['Cumilla','Kandirpar'],['Mymensingh','Ganginarpar']];
/* Does a promo apply to this product? Used by checkout maths and the promo editor. */
function eligible(s,p,pid){const pr=s.products.find(x=>x.id===pid);if(!pr)return false;
 if(p.scope==='category')return (p.scopeCats||[]).includes(pr.cat);
 if(p.scope==='collection')return pr.colls.some(c=>(p.scopeColls||[]).includes(c));
 if(p.scope==='products')return (p.scopeProducts||[]).includes(pid);
 return true}
function calc(s,o){
 const sub=o.items.reduce((a,i)=>a+i.price*i.qty,0);const qty=o.items.reduce((a,i)=>a+i.qty,0);
 /* same rules as the storefront bag and place_order() in supabase.sql:
    bundle % on the whole bag, then the promo code on its eligible items (never more than what is left) */
 const b=s.priv.bundle;const bundleD=(b.on&&qty>=b.minQty)?Math.round(sub*b.pct/100):0;
 let promoD=0;const p=o.promo&&s.promos.find(x=>x.code===o.promo);
 if(p&&sub>=(+p.min||0)){const el=o.items.filter(i=>eligible(s,p,i.pid)).reduce((a,i)=>a+i.price*i.qty,0);if(el>0)promoD=Math.min(Math.max(0,sub-bundleD),p.dtype==='percent'?Math.round(el*p.value/100):Math.min(el,+p.value))}
 const st=s.settings;let fee=o.method==='express'?st.express:(o.zone==='inside'?st.inside:st.outside);
 if(o.method!=='express'&&st.freeOn&&sub>=st.free)fee=0;
 Object.assign(o,{sub,promoD,bundleD,fee,total:Math.max(0,sub-promoD-bundleD+fee)});return o;
}
function genOrders(s){
 const r=rng(20261210);const out=[];const now=Date.now();const codes=['BUNON10','BIJOY15','SILK1000'];
 for(let i=0;i<72;i++){
  const ago=Math.floor(Math.pow(r(),1.25)*48);const d=new Date(now-ago*DAY);d.setHours(9+Math.floor(r()*13),Math.floor(r()*60));
  if(d>now)d.setTime(now-3600e3*(1+i%5));
  const pl=PLACES[Math.floor(r()*PLACES.length)];const nm=NAMES[Math.floor(r()*NAMES.length)];
  const n=1+(r()<.35?1:0)+(r()<.12?1:0);const items=[];
  for(let k=0;k<n;k++){const p=s.products[Math.floor(r()*s.products.length)];items.push({pid:p.id,name:p.name_en,size:['M','L','XL','L','M','S','XXL'][Math.floor(r()*7)],color:s.palette[p.colors[0]][0],qty:r()<.1?2:1,price:p.price})}
  let status;if(ago>6){const x=r();status=x<.82?'completed':x<.9?'cancelled':'shipped'}else if(ago>2){const x=r();status=x<.35?'completed':x<.7?'shipped':'confirmed'}else{status=r()<.6?'new':'confirmed'}
  const o={id:'',date:d.toISOString(),name:nm,phone:'01'+(7+Math.floor(r()*3))+String(Math.floor(r()*1e8)).padStart(8,'0'),email:r()<.55?nm.split(' ')[0].toLowerCase()+Math.floor(r()*90+10)+'@gmail.com':'',district:pl[0],area:pl[1],address:'House '+(1+Math.floor(r()*80))+', Road '+(1+Math.floor(r()*20))+', '+pl[1],notes:r()<.2?'Please call before delivery.':'',items,promo:r()<.22?codes[Math.floor(r()*codes.length)]:'',method:r()<.12?'express':'standard',zone:pl[0]==='Dhaka'?'inside':'outside',payment:'cod',status,history:[]};
  calc(s,o);out.push(o);
 }
 out.sort((a,b)=>new Date(a.date)-new Date(b.date));
 out.forEach((o,i)=>{o.id='BN-'+(10201+i);const t=new Date(o.date).getTime();const steps=['new','confirmed','shipped','completed'];
  if(o.status==='cancelled')o.history=[{s:'new',t:o.date},{s:'cancelled',t:new Date(t+5*3600e3).toISOString()}];
  else{const k=steps.indexOf(o.status);o.history=steps.slice(0,k+1).map((s,j)=>({s,t:new Date(Math.min(Date.now(),t+j*26*3600e3)).toISOString()}))}});
 return out.reverse();
}
