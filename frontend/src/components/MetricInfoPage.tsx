export function MetricInfoPage() {
  return (
    <section className="metric-info">
      <div className="metric-tabs">
        <div className="metric-title">4 основных финансовых показателя экономической эффективности</div>
        <button>NPV</button>
        <button>PI</button>
        <button>DPP</button>
        <button>ARR</button>
      </div>
      <article className="formula-card">
        <div>
          <h2>NPV <span>(Net present value)</span> - чистая текущая стоимость</h2>
          <ul>
            <li>NPV - чистый дисконтированный доход.</li>
            <li>I - инвестиции, необходимые для запуска проекта.</li>
            <li>CF - чистый денежный поток.</li>
          </ul>
        </div>
        <div className="formula">NPV = PV - I = Σ CFₜ × Dₜʳ - I</div>
      </article>
      <article className="formula-card">
        <div>
          <h2>PI <span>(profitability index)</span> - индекс прибыльности</h2>
          <p>Показывает отношение приведенного денежного эффекта к первоначальным инвестициям.</p>
        </div>
        <div className="formula">PI = Σ CFₜ × Dₜʳ / I</div>
      </article>
      <article className="formula-card">
        <div>
          <h2>DPP - дисконтированный период окупаемости</h2>
          <p>Период, за который дисконтированный денежный поток покрывает сумму первоначальных инвестиций.</p>
        </div>
        <div className="formula">DPP = min n: Σ CFₜ / (1+r)ᵗ ≥ I</div>
      </article>
      <article className="formula-card">
        <div>
          <h2>ARR - средняя норма рентабельности</h2>
          <p>Средняя демонстрационная доходность проекта за год.</p>
        </div>
        <div className="formula">ARR = 12 × ΣCFₜ / IN</div>
      </article>
    </section>
  );
}
