import {firstTrip, recordDemoHandover, replanDemo, startDemo} from './judge-workflow.mjs';
import {time} from './engine.mjs';

const byId = id => document.getElementById(id);
let language = globalThis.location?.hash === '#ar' ? 'ar' : 'en';
let step = 0;
let scenario = startDemo();
let recovery;
let receipt;
let dispatched = false;
let selected = scenario.sample.volunteers[0].id;

const t = (en, ar) => language === 'ar' ? ar : en;
const number = value => new Intl.NumberFormat(language === 'ar' ? 'ar-YE' : 'en').format(value);
const demand = () => scenario.initial.meals + scenario.initial.unmet;
const fixtureNames = {
  'Volunteer A':'المتطوع أ', 'Volunteer B':'المتطوع ب', 'Volunteer C':'المتطوع ج', 'Volunteer D':'المتطوع د',
  'Family Support Centre':'مركز دعم الأسر', 'Al Rahma Mosque':'مسجد الرحمة', 'Community Shelter':'المأوى المجتمعي',
  'Al Noor Mosque':'مسجد النور', 'Community Kitchen':'المطبخ المجتمعي', 'Mercy Kitchen':'مطبخ الرحمة'
};
const name = value => t(value, fixtureNames[value] || value);
const metrics = entries => '<dl class="metrics">'+entries.map(([label,value,alert]) =>
  '<div class="metric'+(alert ? ' alert' : '')+'"><dt>'+label+'</dt><dd>'+number(value)+'</dd></div>').join('')+'</dl>';

function view() {
  const steps = [
    t('The need','الاحتياج'), t('Initial plan','الخطة الأولى'),
    t('Revised plan','الخطة المعدّلة'), t('Handover','التسليم')
  ];
  const headings = [
    t('Meals are available. Can they reach the right places?', 'الوجبات متوفرة. هل ستصل إلى الجهات التي تحتاجها؟'),
    t('The initial plan covers every request', 'الخطة الأولى تغطي جميع الطلبات'),
    t('A volunteer cancels. What can still reach people?', 'انسحب متطوع. ما الذي يمكن إيصاله الآن؟'),
    t('One handover is recorded', 'تم تسجيل عملية تسليم واحدة')
  ];
  const descriptions = [
    t('You are coordinating three community sites before Maghrib. Match food, volunteer capacity and delivery deadlines.', 'أنت منسّق لثلاث جهات مجتمعية قبل المغرب. وازن بين الكميات وسعة المتطوعين ومواعيد الوصول.'),
    t('The planner uses the same inputs as the sequential reference. Choose a volunteer to withdraw and recalculate.', 'يستخدم المحرّك المدخلات نفسها التي يستخدمها المرجع التسلسلي. اختر متطوعًا للانسحاب وأعد الحساب.'),
    recovery && (dispatched
      ? t('The first trip is in transit. Record its handover when it reaches the receiving site.', 'الرحلة الأولى في الطريق. سجّل التسليم عند الوصول إلى جهة الاستلام.')
      : t(name(recovery.volunteer.name)+' is unavailable. Check the remaining gaps, then approve and dispatch the first trip.', name(recovery.volunteer.name)+' غير متاح. راجع العجز ثم اعتمد الخطة وأرسل رحلتها الأولى.')),
    t('Only the handover you recorded counts in the last total. The rest of the revised plan remains scheduled in this example.', 'يُحتسب التسليم المسجّل فقط في الرقم الأخير. تظل بقية الخطة المعدّلة مجدولة في هذا المثال.')
  ];
  const cards = [
    [
      [t('Meals available','وجبات متاحة'), scenario.initial.meals + scenario.initial.surplus],
      [t('Meals requested','وجبات مطلوبة'), demand()],
      [t('Volunteers','متطوعون'), scenario.sample.volunteers.length],
      [t('Handed over','تم تسليمها'), 0]
    ],
    [
      [t('Requested','مطلوبة'), demand()], [t('Sequential reference','المرجع التسلسلي'), scenario.reference],
      [t('IftarBalance plan','خطة IftarBalance'), scenario.initial.meals], [t('Handed over','تم تسليمها'), 0]
    ],
    recovery && [
      [t('Initially planned','الخطة الأولى'), scenario.initial.meals], [t('Now planned','الخطة المعدّلة'), recovery.plan.meals],
      [t('Still uncovered','عجز متبقٍ'), recovery.plan.unmet, true],
      dispatched ? [t('In transit','قيد النقل'), firstTrip(recovery.plan).qty] : [t('Handed over','تم تسليمها'), 0]
    ],
    receipt && [
      [t('Revised plan total','إجمالي الخطة المعدّلة'), recovery.plan.meals],
      [t('Still scheduled','ما زالت مجدولة'), recovery.plan.meals - receipt.qty],
      [t('Still uncovered','عجز متبقٍ'), recovery.plan.unmet, true],
      [t('Handed over','تم تسليمها'), receipt.qty]
    ]
  ];
  const actions = [
    t('Calculate the plan','احسب خطة التوزيع'), t('Report cancellation and replan','سجّل الانسحاب وأعد التخطيط'),
    dispatched ? t('Record first handover','سجّل أول تسليم') : t('Approve and dispatch first trip','اعتمد الخطة وأرسل أول رحلة'),
    t('Run the scenario again','أعد تجربة السيناريو')
  ];
  document.documentElement.lang = language;
  document.documentElement.dir = t('ltr','rtl');
  byId('workspace-link').textContent = t('Explore full workspace','جرّب مساحة العمل الكاملة');
  byId('language').lang = t('en','ar');
  byId('language').textContent = t('ARABIC','الإنجليزية');
  byId('intro').innerHTML = '<p class="eyebrow">'+t('Fictional scenario · No account needed','سيناريو افتراضي · بدون حساب')+'</p>'+
    '<h1>'+t('Get surplus iftar meals where they’re needed.','أوصل فائض وجبات الإفطار إلى من يحتاجها.')+'</h1>'+
    '<p class="lede">'+t('Plan deliveries, recover when a volunteer cancels, and record a handover before the cutoff.','خطّط للتوزيع، وعدّل الخطة عند انسحاب متطوع، وسجّل التسليم قبل الموعد النهائي.')+'</p>';
  byId('steps').setAttribute('aria-label',t('Demo progress','مراحل التجربة'));
  byId('steps').innerHTML = '<ol>'+steps.map((label,i) => '<li'+(i === step ? ' aria-current="step"' : '')+'>'+label+'</li>').join('')+'</ol>';
  const choices = step === 1 ? '<label for="volunteer">'+t('Volunteer to withdraw','المتطوع الذي سينسحب')+
    '<select id="volunteer">'+scenario.sample.volunteers.map(person => '<option value="'+person.id+'"'+(person.id === selected ? ' selected' : '')+'>'+name(person.name)+'</option>').join('')+'</select></label>' : '';
  byId('scene').innerHTML = '<h2 id="scene-title" tabindex="-1">'+headings[step]+'</h2><p>'+descriptions[step]+'</p>'+
    metrics(cards[step])+'<div class="controls">'+choices+'<button id="next" class="primary" type="button">'+actions[step]+'</button></div>';
  byId('detail').setAttribute('aria-label',t('Plan details','تفاصيل التوزيع'));
  byId('detail').innerHTML = step === 0 ? '' : details();
  byId('foot').innerHTML = t('Planning figures and handovers use fictional data.', 'أرقام التخطيط والتسليم مبنية على بيانات افتراضية.')+
    ' <a href="https://github.com/xmohamedtariq/Iftar-Balance">'+t('Project source','كود المشروع')+'</a>';
  byId('volunteer')?.addEventListener('change', event => { selected = event.target.value; });
  byId('next').addEventListener('click', advance);
}

function details() {
  const plan = step === 1 ? scenario.initial : recovery.plan;
  const needs = step === 1 ? scenario.sample.needs : recovery.sample.needs;
  const rows = needs.map((need,i) => '<li><span>'+name(need.name)+'</span><strong>'+
    number(plan.r[i])+' '+t('uncovered','عجز')+'</strong></li>');
  const trip = firstTrip(plan);
  const destination = needs.find(need => need.id === trip.needId);
  const handover = receipt ? '<p class="handover">'+name(receipt.recipient)+' · '+number(receipt.qty)+' '+t('meals','وجبة')+' · <bdi>'+receipt.actualTime+'</bdi></p>' : '';
  const first = !receipt ? '<p>'+t('First planned stop: ','أول وجهة مجدولة: ')+name(destination.name)+' · <bdi>'+time(trip.arrive)+'</bdi></p>' : '';
  const reference = step === 1 ? '<p class="handover">'+t(
    'The sequential reference takes the first feasible match in record order.',
    'يختار المرجع التسلسلي أول مطابقة قابلة للتنفيذ بحسب ترتيب السجلات.'
  )+'</p>' : '';
  return reference+handover+'<details open><summary>'+t('Uncovered demand by receiving site','العجز حسب جهة الاستلام')+
    '</summary><ul class="rows">'+rows.join('')+'</ul>'+first+'</details>';
}

function advance() {
  if (step === 1) recovery = replanDemo(scenario.sample, selected);
  if (step === 2 && !dispatched) {
    dispatched = true;
    view();
    byId('next').focus();
    return;
  }
  if (step === 2) receipt = recordDemoHandover(structuredClone(recovery.sample), firstTrip(recovery.plan));
  if (step === 3) {
    scenario = startDemo();
    selected = scenario.sample.volunteers[0].id;
    recovery = undefined;
    receipt = undefined;
    dispatched = false;
  }
  step = (step + 1) % 4;
  view();
  byId('scene-title').focus();
}

byId('language').addEventListener('click', () => {
  language = t('ar','en');
  view();
});
view();
