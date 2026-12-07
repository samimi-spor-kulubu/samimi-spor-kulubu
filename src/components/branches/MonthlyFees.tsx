import {getTranslations} from 'next-intl/server';

/** Single source of truth for monthly training fees (poster: "Ocak 2027
 *  Aylık Eğitim Ücret Listesi"). Update here only. */
const FEES: {key: string; price: string}[] = [
  {key: 'taekwondo', price: '4.500 TL'},
  {key: 'boxing', price: '4.500 TL'},
  {key: 'kickboxing', price: '4.500 TL'},
  {key: 'archery', price: '4.500 TL'},
  {key: 'gymnastics', price: '6.000 TL'}
];

export async function MonthlyFees({className}: {className?: string}) {
  const t = await getTranslations('Prices.monthly');
  return (
    <div className={className}>
      <h2 className="font-heading text-lg tracking-wider text-brand-black dark:text-white">
        {t('title')}
      </h2>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-brand-border text-xs uppercase tracking-widest text-brand-gray">
              <th className="py-2 font-semibold">{t('branch')}</th>
              <th className="py-2 text-right font-semibold">{t('fee')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-brand-border">
            {FEES.map((f) => (
              <tr key={f.key}>
                <td className="py-3 font-medium text-brand-black dark:text-white">
                  {t(`rows.${f.key}`)}
                </td>
                <td className="py-3 text-right font-semibold text-brand-amber">
                  {f.price}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 rounded-lg bg-brand-yellow/20 px-4 py-2 text-sm font-medium text-brand-black dark:text-white">
        {t('note')}
      </p>
    </div>
  );
}
