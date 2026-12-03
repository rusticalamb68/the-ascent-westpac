// The welcome briefing, in several languages. English is the reference text.
// Table and column names are never translated: players type them in SQL.

export type AreaId = 'resorts_lifts' | 'guests' | 'purchases' | 'usage' | 'weather' | 'events';

export const AREAS: { id: AreaId; tables: string[]; x: number; y: number }[] = [
  { id: 'guests', tables: ['guests', 'guests_snapshot'], x: 17, y: 20 },
  { id: 'purchases', tables: ['passes', 'rentals', 'lessons'], x: 17, y: 80 },
  { id: 'usage', tables: ['lift_scans'], x: 50, y: 50 },
  { id: 'resorts_lifts', tables: ['resorts', 'lifts'], x: 83, y: 20 },
  { id: 'weather', tables: ['weather'], x: 83, y: 80 },
  { id: 'events', tables: ['lift_events'], x: 50, y: 88 },
];

export type Ui = {
  fictional: string; role: string; language: string; explore: string; tapArea: string; tablesIn: string; tapTable: string;
  columns: string; joinKeys: string; connectsTo: string; howConnect: string; legend: string; oneRow: string;
  keyTitle: string; leadsTitle: string; start: string; join: string; field: string; note: string; pick: string; readyTitle: string;
};

export type Lang = {
  code: string; name: string; native: string; ui: Ui;
  title: string; intro: string; areas: Record<AreaId, { title: string; body: string }>;
  connected: string; leads: string; key: string;
};

export const LANGS: Lang[] = [
  {
    code: 'en', name: 'English', native: 'English',
    ui: {
      fictional: 'A fictional ski-resort business', role: 'Your role: data analyst', language: 'Language',
      explore: 'Explore the business', tapArea: 'Tap an area on the map to see what it holds.', tablesIn: 'Tables in this area',
      tapTable: 'Tap a table to see its columns.', columns: 'Columns', joinKeys: 'Join keys are in gold', connectsTo: 'Connects to',
      howConnect: 'How the areas connect', legend: 'A line means the two areas share a key you can join on.', oneRow: 'One row',
      keyTitle: 'The key thing to remember', leadsTitle: 'Where this leads', start: 'Start climbing', join: 'Join the expedition', field: 'Rules and field guide',
      note: 'Translations are a guide. English is the reference version. Table and column names always stay in English, because that is what you type in SQL.',
      pick: 'Pick an area to begin', readyTitle: 'Ready?',
    },
    title: 'Welcome to Kea Peak Alpine Co.',
    intro: 'You are working as a data analyst, helping different parts of the organisation answer questions about its resorts, customers and day-to-day operations. The data available to you covers several connected areas of the business.',
    areas: {
      resorts_lifts: { title: 'Resorts and lifts', body: 'Each resort operates a number of lifts. The data describes the resorts and their elevations, together with information about individual lifts such as their name, type, age, capacity and vertical rise.' },
      guests: { title: 'Guests', body: "Customer records contain information such as a guest's name, home region, skiing ability and the date they registered with the company." },
      purchases: { title: 'Purchases and activities', body: 'Guests can purchase ski passes, hire equipment and book ski or snowboard lessons. These records make it possible to analyse customer activity and spending.' },
      usage: { title: 'Lift usage', body: 'When a guest uses a lift, a scan is recorded identifying the guest, the lift and the time of the scan. Because every lift belongs to a resort, this information can be used to understand when and where guests have been skiing, how busy individual lifts are and how frequently guests return.' },
      weather: { title: 'Weather and operating conditions', body: 'Daily observations record conditions at each resort, including snowfall and temperature, as well as whether the resort was operating normally or affected by conditions such as a wind hold. This can be combined with lift activity to understand how weather affects the business.' },
      events: { title: 'Lift operational data', body: 'Lift events provide additional operational and sensor information, including stoppages, their causes and duration, operator shifts and equipment sensor readings. Some of this information is held as nested data, providing an opportunity to work with Snowflake semi-structured data.' },
    },
    connected: 'The tables are therefore different views of the same business rather than independent datasets. A guest may buy several passes, rentals or lessons and make many lift scans. A resort can contain several lifts and have weather observations for many different days. Lift scans connect guests to lifts, while the lift records connect those activities back to the relevant resort.',
    leads: 'As you progress through The Ascent, you will combine these datasets to answer increasingly realistic business questions, starting with simple searches and summaries and progressing to questions such as identifying the busiest lifts, analysing customer spending and retention, assessing the effect of weather on activity, and working with operational telemetry.',
    key: 'Before writing a query, think about what each row in a table represents and how that information relates to the other parts of the ski-resort business. This becomes increasingly important as the exercises involve multiple tables.',
  },
  {
    code: 'mi', name: 'Māori', native: 'Te reo Māori',
    ui: {
      fictional: 'He pakihi wāhi reti pakiwaituhi', role: 'Tō tūranga: kaitātari raraunga', language: 'Reo',
      explore: 'Tūhura i te pakihi', tapArea: 'Pāwhiri i tētahi wāhi o te mapi kia kite i ōna tūemi.', tablesIn: 'Ngā ripanga o tēnei wāhi',
      tapTable: 'Pāwhiri i tētahi ripanga kia kite i ōna tīwae.', columns: 'Ngā tīwae', joinKeys: 'He koura ngā kī hono', connectsTo: 'E hono ana ki',
      howConnect: 'Te hono o ngā wāhi', legend: 'Ko te rārangi e whakaatu ana he kī tahi ngā wāhi e rua hei hono.', oneRow: 'Te rōpū kotahi',
      keyTitle: 'Te mea matua hei maumahara', leadsTitle: 'Te ara kei mua', start: 'Tīmata te piki', join: 'Whakauru ki te hīkoi', field: 'Ngā ture me te aratohu',
      note: 'He aratohu noa ngā whakamāoritanga. Ko te reo Pākehā te tuhinga tūturu. Ka noho tonu ngā ingoa ripanga me ngā ingoa tīwae ki te reo Pākehā, nā te mea koirā ka patohia e koe i roto i te SQL.',
      pick: 'Kōwhiria tētahi wāhi hei tīmata', readyTitle: 'Kua rite?',
    },
    title: 'Nau mai ki Kea Peak Alpine Co.',
    intro: 'Kei te mahi koe hei kaitātari raraunga, e āwhina ana i ngā wāhi rerekē o te whakahaere ki te whakautu pātai mō ōna wāhi reti, ōna kiritaki me āna mahi o ia rā. He maha ngā wāhi hono o te pakihi e kapi ana i ngā raraunga kei a koe.',
    areas: {
      resorts_lifts: { title: 'Ngā wāhi reti me ngā hiki (lifts)', body: 'He maha ngā hiki e whakahaerehia ana e ia wāhi reti. E whakaahua ana ngā raraunga i ngā wāhi reti me ō rātou teitei, me ngā mōhiohio mō ia hiki, pēnei i tōna ingoa, momo, pakeke, kaha uta me te piki poutū.' },
      guests: { title: 'Ngā manuhiri', body: 'Kei ngā rekoata kiritaki ngā mōhiohio pēnei i te ingoa o te manuhiri, tōna rohe kāinga, tōna pūkenga reti me te rā i rēhita ai ia ki te kamupene.' },
      purchases: { title: 'Ngā hokonga me ngā mahi', body: 'Ka taea e ngā manuhiri te hoko i ngā kāri reti, te whakarato taputapu me te pukapuka i ngā akoranga reti, hōkī hukarere rānei. Mā ēnei rekoata e taea ai te tātari i ngā mahi me ngā whakapaunga a ngā kiritaki.' },
      usage: { title: 'Te whakamahi hiki', body: 'Ina whakamahi tētahi manuhiri i tētahi hiki, ka tuhia he matawai e tautuhi ana i te manuhiri, te hiki me te wā o te matawai. I te mea he wāhi reti tō ia hiki, ka taea e ēnei mōhiohio te whakamārama i te wā me te wāhi i reti ai ngā manuhiri, te pōhara o ia hiki, me te auau o te hoki mai o ngā manuhiri.' },
      weather: { title: 'Te huarere me ngā āhuatanga whakahaere', body: 'Ka tuhia ngā tirohanga ia rā i ngā āhuatanga o ia wāhi reti, tae atu ki te hukarere me te pāmahana, me te mea i whakahaerehia pai te wāhi reti, i pānga rānei e tētahi āhuatanga pēnei i te whakatārewa nā te hau. Ka taea te honohono tēnei ki ngā mahi hiki hei mārama ai te pānga o te huarere ki te pakihi.' },
      events: { title: 'Ngā raraunga whakahaere hiki', body: 'Ka tukuna e ngā takahanga hiki he mōhiohio whakahaere me te rongo taputapu atu anō, tae atu ki ngā aukati, ō rātou take me te roa, ngā wāhanga mahi a ngā kaiwhakahaere, me ngā tākaro a ngā rongo taputapu. Kei roto i ētahi o ēnei mōhiohio he raraunga kōpiri, hei wā ki te mahi me ngā raraunga ahua-tūmatanui o Snowflake.' },
    },
    connected: 'Nō reira ko ngā ripanga he tirohanga rerekē ki te pakihi kotahi, ehara i ngā huinga raraunga motuhake. Tērā pea ka hoko tētahi manuhiri i ētahi kāri, utu hoko taputapu, akoranga rānei, ā, he maha ngā matawai hiki. Ka whai hiki maha tētahi wāhi reti, ā, he maha ngā tirohanga huarere mō ngā rā rerekē. Ka hono ngā matawai hiki i ngā manuhiri ki ngā hiki, ā, ka hono ngā rekoata hiki i aua mahi ki te wāhi reti e tika ana.',
    leads: 'Ina haere koe i roto i The Ascent, ka honohono koe i ēnei huinga raraunga hei whakautu i ngā pātai pakihi e tino pono ana, mai i ngā rapunga me ngā whakarāpopototanga ngāwari ki ngā pātai pēnei i te kimi i ngā hiki tino pōhara, te tātari i ngā whakapaunga me te pupuri kiritaki, te aromatawai i te pānga o te huarere ki ngā mahi, me te mahi ki ngā raraunga hātepe whakahaere.',
    key: 'I mua i te tuhi i tētahi pātai, whakaarohia he aha te tikanga o ia rōpū (row) o tētahi ripanga, me tōna hononga ki ētahi atu wāhanga o te pakihi wāhi reti. Ka kaha ake te hira o tēnei i ngā mahi e whai ana i ngā ripanga maha.',
  },
  {
    code: 'zh', name: 'Chinese (Simplified)', native: '简体中文',
    ui: {
      fictional: '一家虚构的滑雪度假村企业', role: '你的角色：数据分析师', language: '语言',
      explore: '探索这家企业', tapArea: '点击地图上的区域，查看其中包含的内容。', tablesIn: '该区域的数据表',
      tapTable: '点击数据表查看其字段。', columns: '字段', joinKeys: '金色为关联键', connectsTo: '关联到',
      howConnect: '各区域如何关联', legend: '连线表示两个区域共享可用于关联的键。', oneRow: '一行代表',
      keyTitle: '请牢记', leadsTitle: '接下来', start: '开始攀登', join: '加入远征', field: '规则与手册',
      note: '翻译仅供参考，以英文为准。表名和字段名始终保持英文，因为你在 SQL 中输入的就是英文。',
      pick: '选择一个区域开始', readyTitle: '准备好了吗？',
    },
    title: '欢迎来到 Kea Peak Alpine Co.',
    intro: '你的身份是数据分析师，帮助公司各部门解答与度假村、客户和日常运营有关的问题。你可以使用的数据涵盖了业务中几个相互关联的领域。',
    areas: {
      resorts_lifts: { title: '度假村与缆车', body: '每个度假村运营若干条缆车。数据描述了各度假村及其海拔，以及每条缆车的信息，例如名称、类型、车龄、运力和垂直落差。' },
      guests: { title: '客人', body: '客户记录包含客人的姓名、所在地区、滑雪水平以及在公司注册的日期等信息。' },
      purchases: { title: '购买与活动', body: '客人可以购买雪票、租用装备，以及预订滑雪或单板课程。这些记录可用于分析客户的活动和消费。' },
      usage: { title: '缆车使用', body: '客人每次乘坐缆车，都会记录一次扫码，标明客人、缆车和扫码时间。由于每条缆车都属于某个度假村，这些信息可用于了解客人何时何地滑雪、各条缆车的繁忙程度，以及客人回访的频率。' },
      weather: { title: '天气与运营状况', body: '每日观测记录了各度假村的状况，包括降雪量和气温，以及度假村是否正常运营，或是否受到大风停运等情况影响。将其与缆车活动结合，可以了解天气如何影响业务。' },
      events: { title: '缆车运营数据', body: '缆车事件提供更多运营和传感器信息，包括停运及其原因和时长、操作员班次以及设备传感器读数。其中部分信息以嵌套数据形式保存，让你有机会使用 Snowflake 的半结构化数据。' },
    },
    connected: '因此，这些表是同一业务的不同视图，而不是相互独立的数据集。一位客人可能购买多张雪票、租用多次装备或预订多节课程，并产生大量缆车扫码记录。一个度假村可以有多条缆车，并有许多不同日期的天气观测。缆车扫码把客人与缆车联系起来，而缆车记录又把这些活动关联回相应的度假村。',
    leads: '随着你在 The Ascent 中不断前进，你将综合运用这些数据集来回答越来越贴近现实的业务问题：从简单的查询和汇总开始，逐步过渡到找出最繁忙的缆车、分析客户消费与留存、评估天气对活动的影响，以及处理运营遥测数据。',
    key: '编写查询之前，先想清楚表中每一行代表什么，以及这些信息与滑雪度假村业务其他部分的关系。随着练习涉及多张表，这一点会越来越重要。',
  },
  {
    code: 'hi', name: 'Hindi', native: 'हिन्दी',
    ui: {
      fictional: 'एक काल्पनिक स्की-रिसॉर्ट व्यवसाय', role: 'आपकी भूमिका: डेटा विश्लेषक', language: 'भाषा',
      explore: 'व्यवसाय को जानें', tapArea: 'नक्शे पर किसी क्षेत्र को छुएँ और देखें कि उसमें क्या है।', tablesIn: 'इस क्षेत्र की तालिकाएँ',
      tapTable: 'किसी तालिका को छुएँ और उसके कॉलम देखें।', columns: 'कॉलम', joinKeys: 'सुनहरे रंग में जॉइन कुंजियाँ', connectsTo: 'इनसे जुड़ा है',
      howConnect: 'क्षेत्र आपस में कैसे जुड़ते हैं', legend: 'रेखा का मतलब है कि दोनों क्षेत्रों में एक साझा कुंजी है जिस पर जॉइन किया जा सकता है।', oneRow: 'एक पंक्ति',
      keyTitle: 'सबसे ज़रूरी बात', leadsTitle: 'आगे क्या', start: 'चढ़ाई शुरू करें', join: 'अभियान में शामिल हों', field: 'नियम और मार्गदर्शिका',
      note: 'अनुवाद केवल मार्गदर्शन के लिए हैं। अंग्रेज़ी ही मूल संस्करण है। तालिका और कॉलम के नाम हमेशा अंग्रेज़ी में रहते हैं, क्योंकि SQL में आप वही टाइप करते हैं।',
      pick: 'शुरू करने के लिए कोई क्षेत्र चुनें', readyTitle: 'तैयार हैं?',
    },
    title: 'Kea Peak Alpine Co. में आपका स्वागत है',
    intro: 'आप एक डेटा विश्लेषक के रूप में काम कर रहे हैं और संगठन के अलग-अलग हिस्सों को उसके रिसॉर्ट, ग्राहकों और रोज़मर्रा के संचालन से जुड़े सवालों के जवाब देने में मदद कर रहे हैं। आपको उपलब्ध डेटा व्यवसाय के कई आपस में जुड़े क्षेत्रों को कवर करता है।',
    areas: {
      resorts_lifts: { title: 'रिसॉर्ट और लिफ़्ट', body: 'हर रिसॉर्ट कई लिफ़्ट चलाता है। डेटा में रिसॉर्ट और उनकी ऊँचाई का विवरण है, साथ ही हर लिफ़्ट की जानकारी है, जैसे उसका नाम, प्रकार, उम्र, क्षमता और ऊर्ध्वाधर चढ़ाई।' },
      guests: { title: 'मेहमान', body: 'ग्राहक रिकॉर्ड में मेहमान का नाम, गृह क्षेत्र, स्कीइंग का स्तर और कंपनी में पंजीकरण की तारीख जैसी जानकारी होती है।' },
      purchases: { title: 'खरीदारी और गतिविधियाँ', body: 'मेहमान स्की पास खरीद सकते हैं, उपकरण किराए पर ले सकते हैं और स्की या स्नोबोर्ड के पाठ बुक कर सकते हैं। इन रिकॉर्ड से ग्राहकों की गतिविधि और खर्च का विश्लेषण किया जा सकता है।' },
      usage: { title: 'लिफ़्ट का उपयोग', body: 'जब कोई मेहमान लिफ़्ट का उपयोग करता है, तो एक स्कैन दर्ज होता है जिसमें मेहमान, लिफ़्ट और स्कैन का समय होता है। हर लिफ़्ट किसी रिसॉर्ट की होती है, इसलिए इस जानकारी से समझा जा सकता है कि मेहमान कब और कहाँ स्की कर रहे थे, कौन-सी लिफ़्ट कितनी व्यस्त है और मेहमान कितनी बार लौटते हैं।' },
      weather: { title: 'मौसम और संचालन की स्थिति', body: 'दैनिक अवलोकन हर रिसॉर्ट की स्थिति दर्ज करते हैं, जिनमें बर्फ़बारी और तापमान शामिल हैं, और यह भी कि रिसॉर्ट सामान्य रूप से चल रहा था या तेज़ हवा के कारण रोक जैसी स्थितियों से प्रभावित था। इसे लिफ़्ट गतिविधि के साथ जोड़कर समझा जा सकता है कि मौसम व्यवसाय को कैसे प्रभावित करता है।' },
      events: { title: 'लिफ़्ट संचालन डेटा', body: 'लिफ़्ट इवेंट अतिरिक्त संचालन और सेंसर जानकारी देते हैं, जैसे रुकावटें, उनके कारण और अवधि, ऑपरेटर की पालियाँ और उपकरण के सेंसर रीडिंग। इसमें से कुछ जानकारी नेस्टेड डेटा के रूप में रखी गई है, जिससे आपको Snowflake के अर्ध-संरचित डेटा के साथ काम करने का मौका मिलता है।' },
    },
    connected: 'इसलिए ये तालिकाएँ एक ही व्यवसाय के अलग-अलग दृश्य हैं, स्वतंत्र डेटासेट नहीं। एक मेहमान कई पास, किराए या पाठ खरीद सकता है और कई बार लिफ़्ट स्कैन कर सकता है। एक रिसॉर्ट में कई लिफ़्ट हो सकती हैं और उसके कई अलग-अलग दिनों के मौसम अवलोकन हो सकते हैं। लिफ़्ट स्कैन मेहमानों को लिफ़्ट से जोड़ते हैं, जबकि लिफ़्ट रिकॉर्ड उन गतिविधियों को संबंधित रिसॉर्ट से जोड़ते हैं।',
    leads: 'The Ascent में आगे बढ़ते हुए, आप इन डेटासेट को मिलाकर लगातार अधिक वास्तविक व्यावसायिक सवालों के जवाब देंगे। शुरुआत सरल खोज और सारांश से होगी, और फिर सबसे व्यस्त लिफ़्ट पहचानना, ग्राहकों के खर्च और उनके बने रहने का विश्लेषण, गतिविधि पर मौसम का असर आँकना और संचालन टेलीमेट्री के साथ काम करने जैसे सवाल आएँगे।',
    key: 'क्वेरी लिखने से पहले सोचें कि तालिका की हर पंक्ति क्या दर्शाती है और वह जानकारी स्की-रिसॉर्ट व्यवसाय के बाकी हिस्सों से कैसे जुड़ती है। जब अभ्यास में कई तालिकाएँ शामिल होंगी, तब यह और भी ज़रूरी हो जाएगा।',
  },
  {
    code: 'es', name: 'Spanish', native: 'Español',
    ui: {
      fictional: 'Un negocio ficticio de estación de esquí', role: 'Tu papel: analista de datos', language: 'Idioma',
      explore: 'Explora el negocio', tapArea: 'Toca un área del mapa para ver qué contiene.', tablesIn: 'Tablas de esta área',
      tapTable: 'Toca una tabla para ver sus columnas.', columns: 'Columnas', joinKeys: 'Las claves de unión van en dorado', connectsTo: 'Se conecta con',
      howConnect: 'Cómo se conectan las áreas', legend: 'Una línea indica que las dos áreas comparten una clave por la que puedes unirlas.', oneRow: 'Una fila',
      keyTitle: 'Lo más importante', leadsTitle: 'Hacia dónde vas', start: 'Empezar a escalar', join: 'Unirse a la expedición', field: 'Reglas y guía',
      note: 'Las traducciones son orientativas. La versión de referencia es la inglesa. Los nombres de tablas y columnas siempre se quedan en inglés, porque es lo que escribes en SQL.',
      pick: 'Elige un área para empezar', readyTitle: '¿Listo?',
    },
    title: 'Te damos la bienvenida a Kea Peak Alpine Co.',
    intro: 'Trabajas como analista de datos y ayudas a distintas áreas de la organización a responder preguntas sobre sus estaciones, clientes y operaciones del día a día. Los datos a tu disposición abarcan varias áreas conectadas del negocio.',
    areas: {
      resorts_lifts: { title: 'Estaciones y remontes', body: 'Cada estación opera varios remontes. Los datos describen las estaciones y sus altitudes, junto con información de cada remonte, como su nombre, tipo, antigüedad, capacidad y desnivel.' },
      guests: { title: 'Huéspedes', body: 'Los registros de clientes contienen información como el nombre del huésped, su región de origen, su nivel de esquí y la fecha en que se registró en la empresa.' },
      purchases: { title: 'Compras y actividades', body: 'Los huéspedes pueden comprar forfaits, alquilar equipo y reservar clases de esquí o snowboard. Estos registros permiten analizar la actividad y el gasto de los clientes.' },
      usage: { title: 'Uso de remontes', body: 'Cuando un huésped usa un remonte, se registra un escaneo que identifica al huésped, el remonte y la hora. Como cada remonte pertenece a una estación, esta información sirve para entender cuándo y dónde han esquiado los huéspedes, qué tan concurrido está cada remonte y con qué frecuencia regresan los huéspedes.' },
      weather: { title: 'Clima y condiciones de operación', body: 'Las observaciones diarias registran las condiciones de cada estación, incluidas la nevada y la temperatura, así como si la estación operaba con normalidad o estaba afectada por situaciones como una parada por viento. Esto se puede combinar con la actividad de los remontes para entender cómo influye el clima en el negocio.' },
      events: { title: 'Datos operativos de los remontes', body: 'Los eventos de los remontes aportan información operativa y de sensores adicional, como paradas, sus causas y duración, turnos de operadores y lecturas de sensores del equipo. Parte de esta información se guarda como datos anidados, lo que ofrece la oportunidad de trabajar con datos semiestructurados de Snowflake.' },
    },
    connected: 'Por lo tanto, las tablas son distintas vistas del mismo negocio y no conjuntos de datos independientes. Un huésped puede comprar varios forfaits, alquileres o clases y generar muchos escaneos de remontes. Una estación puede tener varios remontes y observaciones del clima de muchos días distintos. Los escaneos conectan a los huéspedes con los remontes, y los registros de remontes conectan esas actividades con la estación correspondiente.',
    leads: 'A medida que avances en The Ascent, combinarás estos conjuntos de datos para responder preguntas de negocio cada vez más realistas: empezarás con búsquedas y resúmenes sencillos y llegarás a identificar los remontes más concurridos, analizar el gasto y la retención de clientes, evaluar el efecto del clima en la actividad y trabajar con telemetría operativa.',
    key: 'Antes de escribir una consulta, piensa qué representa cada fila de una tabla y cómo se relaciona esa información con las demás partes del negocio de la estación de esquí. Esto se vuelve cada vez más importante cuando los ejercicios incluyen varias tablas.',
  },
  {
    code: 'fil', name: 'Filipino', native: 'Filipino',
    ui: {
      fictional: 'Isang kathang-isip na negosyong ski resort', role: 'Ang papel mo: data analyst', language: 'Wika',
      explore: 'Tuklasin ang negosyo', tapArea: 'Pindutin ang isang bahagi ng mapa para makita ang laman nito.', tablesIn: 'Mga table sa bahaging ito',
      tapTable: 'Pindutin ang isang table para makita ang mga column nito.', columns: 'Mga column', joinKeys: 'Ginto ang mga join key', connectsTo: 'Konektado sa',
      howConnect: 'Paano magkakaugnay ang mga bahagi', legend: 'Ang linya ay nangangahulugang may pinagsasaluhang key ang dalawang bahagi na maaari mong i-join.', oneRow: 'Isang row',
      keyTitle: 'Ang pinakamahalagang tandaan', leadsTitle: 'Saan ito patungo', start: 'Simulan ang pag-akyat', join: 'Sumali sa ekspedisyon', field: 'Mga patakaran at gabay',
      note: 'Gabay lamang ang mga salin. Ang Ingles ang batayang bersyon. Mananatiling Ingles ang mga pangalan ng table at column dahil iyon ang itina-type mo sa SQL.',
      pick: 'Pumili ng bahagi para magsimula', readyTitle: 'Handa na?',
    },
    title: 'Maligayang pagdating sa Kea Peak Alpine Co.',
    intro: 'Nagtatrabaho ka bilang data analyst at tinutulungan mo ang iba’t ibang bahagi ng organisasyon na sagutin ang mga tanong tungkol sa mga resort, customer at pang-araw-araw na operasyon nito. Sakop ng datos na magagamit mo ang ilang magkakaugnay na bahagi ng negosyo.',
    areas: {
      resorts_lifts: { title: 'Mga resort at lift', body: 'May maraming lift ang bawat resort. Inilalarawan ng datos ang mga resort at ang kanilang elevation, kasama ang impormasyon tungkol sa bawat lift tulad ng pangalan, uri, edad, kapasidad at patayong taas na inaakyat.' },
      guests: { title: 'Mga bisita', body: 'Naglalaman ang mga talaan ng customer ng impormasyon tulad ng pangalan ng bisita, rehiyon ng tirahan, antas ng kasanayan sa pag-ski at petsa ng pagrehistro sa kumpanya.' },
      purchases: { title: 'Mga pagbili at aktibidad', body: 'Maaaring bumili ang mga bisita ng ski pass, umupa ng kagamitan at mag-book ng mga aralin sa ski o snowboard. Sa mga talaang ito, maaaring suriin ang aktibidad at paggastos ng mga customer.' },
      usage: { title: 'Paggamit ng lift', body: 'Kapag gumamit ng lift ang isang bisita, may naitatalang scan na kumikilala sa bisita, sa lift at sa oras ng scan. Dahil nabibilang sa isang resort ang bawat lift, magagamit ang impormasyong ito para maunawaan kung kailan at saan nag-ski ang mga bisita, gaano ka-abala ang bawat lift at gaano kadalas bumabalik ang mga bisita.' },
      weather: { title: 'Panahon at kondisyon sa operasyon', body: 'Itinatala ng mga arawang obserbasyon ang kondisyon sa bawat resort, kasama ang pagbagsak ng niyebe at temperatura, pati kung normal ang takbo ng resort o naapektuhan ng mga kondisyon tulad ng pagtigil dahil sa hangin. Maaari itong pagsamahin sa aktibidad ng mga lift para maunawaan kung paano naaapektuhan ng panahon ang negosyo.' },
      events: { title: 'Datos sa operasyon ng lift', body: 'Nagbibigay ang mga lift event ng karagdagang impormasyon sa operasyon at sensor, kabilang ang mga paghinto, ang mga sanhi at tagal nito, mga shift ng operator at mga basa ng sensor ng kagamitan. Ang ilan sa impormasyong ito ay nakaimbak bilang nested data, na pagkakataon para magtrabaho sa semi-structured data ng Snowflake.' },
    },
    connected: 'Kaya ang mga table ay iba’t ibang tanaw sa iisang negosyo, hindi magkakahiwalay na dataset. Maaaring bumili ang isang bisita ng ilang pass, rental o aralin at gumawa ng maraming lift scan. Maaaring may ilang lift ang isang resort at may obserbasyon ng panahon sa maraming iba’t ibang araw. Iniuugnay ng mga lift scan ang mga bisita sa mga lift, at iniuugnay naman ng mga talaan ng lift ang mga aktibidad na iyon pabalik sa kaukulang resort.',
    leads: 'Habang sumusulong ka sa The Ascent, pagsasamahin mo ang mga dataset na ito para sagutin ang lalong makatotohanang mga tanong sa negosyo. Magsisimula ka sa simpleng paghahanap at buod, at susulong sa mga tanong tulad ng pagtukoy sa pinakaabalang mga lift, pagsusuri sa paggastos at pananatili ng mga customer, pagtatasa sa epekto ng panahon sa aktibidad, at pagtatrabaho sa operational telemetry.',
    key: 'Bago sumulat ng query, pag-isipan kung ano ang kinakatawan ng bawat row sa isang table at kung paano ito may kaugnayan sa iba pang bahagi ng negosyong ski resort. Lalo itong nagiging mahalaga habang kinasasangkutan ng mga ehersisyo ang maraming table.',
  },
];
