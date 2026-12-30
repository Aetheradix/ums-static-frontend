import type { Advocate, Officer } from './types';
import { formatDate, todayIso } from './utils';

const COURT_HI: Record<string, string> = {
  'High Court': 'माननीय उच्च न्यायालय, मध्यप्रदेश',
  'Supreme Court': 'माननीय सर्वोच्च न्यायालय',
  'District Court': 'माननीय जिला न्यायालय',
  'Labour Court': 'माननीय श्रम न्यायालय',
  Tribunal: 'माननीय अधिकरण',
};

interface OrderInput {
  caseNo: string;
  title: string;
  court: string;
  bench: string;
  outwardNo?: string;
}

/**
 * Appointment order naming the advocate and OIC. The wording is fixed; the
 * case details are filled in and the text stays editable for rare cases.
 */
export function buildAppointmentOrder(
  c: OrderInput,
  advocate?: Advocate,
  officer?: Officer
) {
  return `देवी अहिल्या विश्वविद्यालय, इंदौर
(विधि प्रकोष्ठ)

क्रमांक : ${c.outwardNo || '____________'}                    दिनांक : ${formatDate(todayIso())}

// आदेश //

${COURT_HI[c.court] ?? c.court}, ${c.bench} में दायर प्रकरण क्रमांक ${c.caseNo} (${c.title}) में विश्वविद्यालय की ओर से पक्ष समर्थन हेतु ${advocate?.name ?? '____________'}, अधिवक्ता को नियुक्त किया जाता है।

उक्त प्रकरण में ${officer ? `${officer.name}, ${officer.designation} (${officer.department})` : '____________'} को प्रभारी अधिकारी (OIC) नियुक्त किया जाता है। प्रभारी अधिकारी प्रकरण से संबंधित समस्त अभिलेख अधिवक्ता को उपलब्ध कराते हुए निर्धारित समय-सीमा में जवाब प्रस्तुत कराना सुनिश्चित करें।

अधिवक्ता से अनुरोध है कि वकालतनामा एक सप्ताह के भीतर प्रस्तुत कर विधि प्रकोष्ठ को सूचित करें।

संलग्न : 1. वकालतनामा   2. याचिका की प्रति


सहायक कुलसचिव (विधि)                                        कुलसचिव`;
}

/** Order making DAVV's OIC the Coordinator for the State's reply. */
export function buildCoordinatorOrder(
  c: OrderInput,
  letterNo: string,
  officer?: Officer
) {
  return `देवी अहिल्या विश्वविद्यालय, इंदौर
(विधि प्रकोष्ठ)

क्रमांक : ____________                    दिनांक : ${formatDate(todayIso())}

// आदेश //

मध्यप्रदेश शासन, उच्च शिक्षा विभाग के पत्र क्रमांक ${letterNo} के अनुक्रम में प्रकरण क्रमांक ${c.caseNo} (${c.title}) में शासन की ओर से जवाब प्रस्तुत करने हेतु ${officer ? `${officer.name}, ${officer.designation} (${officer.department})` : '____________'} को समन्वयक (Coordinator) नियुक्त किया जाता है।

समन्वयक, अतिरिक्त महाधिवक्ता कार्यालय द्वारा नामित शासकीय अधिवक्ता से संपर्क कर विश्वविद्यालय के जवाब के आधार पर शासन का जवाब समय-सीमा में प्रस्तुत कराना सुनिश्चित करें।


सहायक कुलसचिव (विधि)                                        कुलसचिव`;
}
