CREATE TABLE departments (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT
);

CREATE TABLE business_processes (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    area VARCHAR(120) NOT NULL,
    description TEXT
);

CREATE TABLE ai_initiatives (
    id SERIAL PRIMARY KEY,
    name VARCHAR(240) NOT NULL,
    source_type VARCHAR(40) NOT NULL CHECK (source_type IN ('internal_new', 'internal_existing', 'open_source')),
    department_id INTEGER REFERENCES departments(id),
    business_process_id INTEGER REFERENCES business_processes(id),
    business_area VARCHAR(120),
    task_type VARCHAR(120),
    short_description TEXT,
    full_description TEXT,
    status VARCHAR(40) NOT NULL CHECK (status IN ('idea', 'prototype', 'pilot', 'production', 'archived')),
    model_type VARCHAR(120),
    input_data_types TEXT,
    output_data_types TEXT,
    infrastructure_requirements TEXT,
    estimated_latency_ms INTEGER,
    estimated_cost_per_1000_requests NUMERIC(12, 2),
    estimated_monthly_cost NUMERIC(14, 2),
    performance_score DOUBLE PRECISION,
    risk_level VARCHAR(40),
    risk_description TEXT,
    implementation_complexity VARCHAR(40),
    expected_business_effect TEXT,
    limitations TEXT,
    owner VARCHAR(160),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE metric_definitions (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    unit VARCHAR(40),
    value_type VARCHAR(40) NOT NULL,
    direction VARCHAR(40) NOT NULL CHECK (direction IN ('higher_is_better', 'lower_is_better', 'neutral')),
    category VARCHAR(80) NOT NULL
);

CREATE TABLE initiative_metrics (
    id SERIAL PRIMARY KEY,
    initiative_id INTEGER NOT NULL REFERENCES ai_initiatives(id) ON DELETE CASCADE,
    metric_definition_id INTEGER NOT NULL REFERENCES metric_definitions(id),
    metric_value NUMERIC(14, 3),
    metric_text_value TEXT,
    calculated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    source VARCHAR(120)
);

CREATE TABLE test_call_records (
    id SERIAL PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    call_datetime TIMESTAMPTZ NOT NULL,
    duration_seconds INTEGER,
    waiting_time_seconds INTEGER,
    dropped_before_operator BOOLEAN,
    topic VARCHAR(160),
    transcript TEXT,
    operator_id VARCHAR(40),
    sentiment VARCHAR(40),
    resolution_status VARCHAR(80)
);

CREATE TABLE test_chatbot_dialogs (
    id SERIAL PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    dialog_datetime TIMESTAMPTZ NOT NULL,
    channel VARCHAR(80),
    topic VARCHAR(160),
    messages_json JSONB,
    resolved_by_bot BOOLEAN,
    transferred_to_operator BOOLEAN,
    satisfaction_score INTEGER
);

CREATE TABLE test_transactions (
    id SERIAL PRIMARY KEY,
    client_id VARCHAR(40) NOT NULL,
    transaction_datetime TIMESTAMPTZ NOT NULL,
    amount NUMERIC(14, 2),
    currency VARCHAR(8),
    merchant_category VARCHAR(120),
    country VARCHAR(80),
    device_fingerprint VARCHAR(120),
    is_suspicious BOOLEAN,
    is_confirmed_fraud BOOLEAN,
    fraud_type VARCHAR(120)
);

CREATE TABLE test_fraud_patterns (
    id SERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    pattern_type VARCHAR(120),
    related_features TEXT,
    severity VARCHAR(40),
    example_json JSONB
);

CREATE TABLE test_credit_applications (
    id SERIAL PRIMARY KEY,
    application_id VARCHAR(40) NOT NULL,
    monthly_income NUMERIC(14, 2),
    requested_amount NUMERIC(14, 2),
    term_months INTEGER,
    debt_load NUMERIC(5, 2),
    decision VARCHAR(40),
    default_risk_bucket VARCHAR(40)
);

CREATE TABLE test_documents (
    id SERIAL PRIMARY KEY,
    document_type VARCHAR(120),
    pages_count INTEGER,
    has_scan_defects BOOLEAN,
    extracted_fields_json JSONB,
    manual_review_required BOOLEAN
);

CREATE TABLE analysis_requests (
    id SERIAL PRIMARY KEY,
    user_query TEXT NOT NULL,
    detected_business_area VARCHAR(120),
    detected_business_process_id INTEGER REFERENCES business_processes(id),
    status VARCHAR(40) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    completed_at TIMESTAMPTZ,
    selected_initiatives_json JSONB,
    selected_datasets_json JSONB,
    llm_prompt TEXT,
    llm_response TEXT,
    final_report TEXT,
    error_message TEXT
);

CREATE TABLE risk_assessments (
    id SERIAL PRIMARY KEY,
    initiative_id INTEGER NOT NULL REFERENCES ai_initiatives(id) ON DELETE CASCADE,
    risk_category VARCHAR(120) NOT NULL,
    risk_level VARCHAR(40) NOT NULL,
    description TEXT,
    mitigation_measures TEXT
);

CREATE INDEX idx_ai_initiatives_filters ON ai_initiatives(source_type, status, risk_level, business_area, task_type);
CREATE INDEX idx_metric_code ON metric_definitions(code);
CREATE INDEX idx_analysis_created_at ON analysis_requests(created_at DESC);

INSERT INTO departments (name, description) VALUES
('Департамент информационной безопасности', 'Контроль мошенничества, киберрисков и безопасных клиентских операций.'),
('Розничный бизнес', 'Клиентские продукты, кредитование и цифровые каналы.'),
('Контактный центр', 'Голосовая поддержка, операторы и сервисные сценарии.'),
('Операционный блок', 'Документооборот, обработка заявок и контроль качества.'),
('Центр данных и ИИ', 'Методология, инфраструктура и сопровождение ИИ-решений.');

INSERT INTO business_processes (name, area, description) VALUES
('Антифрод транзакций', 'anti_fraud', 'Выявление подозрительных операций и снижение потерь от мошенничества.'),
('Клиентская поддержка', 'customer_support', 'Обработка обращений в цифровых каналах и маршрутизация запросов.'),
('Колл-центр', 'call_center', 'Голосовые обращения, ожидание оператора и прогнозирование нагрузки.'),
('Кредитный скоринг', 'scoring', 'Оценка кредитного риска и поддержка решений по заявкам.'),
('Документооборот', 'documents', 'Извлечение данных из документов и автоматизация ручной проверки.'),
('Анализ тональности', 'client_sentiment', 'Оценка эмоций клиентов в звонках и чатах.');

INSERT INTO metric_definitions (code, name, description, unit, value_type, direction, category) VALUES
('NPV', 'Чистая текущая стоимость', 'Демонстрационная оценка дисконтированного эффекта проекта на тестовых данных.', 'млн ₽', 'number', 'higher_is_better', 'financial'),
('PI', 'Индекс прибыльности', 'Отношение приведенного денежного эффекта к первоначальным инвестициям.', 'коэф.', 'number', 'higher_is_better', 'financial'),
('DPP', 'Дисконтированный период окупаемости', 'Период, за который дисконтированный поток покрывает начальные инвестиции.', 'мес.', 'number', 'lower_is_better', 'financial'),
('ARR', 'Средняя норма рентабельности', 'Средняя демонстрационная доходность проекта за год.', '%', 'number', 'higher_is_better', 'financial');

INSERT INTO ai_initiatives
(name, source_type, department_id, business_process_id, business_area, task_type, short_description, full_description, status, model_type, input_data_types, output_data_types, infrastructure_requirements, estimated_latency_ms, estimated_cost_per_1000_requests, estimated_monthly_cost, performance_score, risk_level, risk_description, implementation_complexity, expected_business_effect, limitations, owner)
VALUES
('GPB Fraud Shield v2', 'internal_existing', 1, 1, 'anti_fraud', 'fraud_detection', 'Производственная антифрод-модель для онлайн-транзакций.', 'Использует признаки устройства, географии, суммы, категории мерчанта и историю клиента. Подходит как базовая точка сравнения для новых антифрод-инициатив.', 'production', 'gradient boosting', 'transactions, device fingerprints, merchant metadata', 'fraud probability, rule trigger', 'CPU cluster, PostgreSQL feature store', 140, 12.50, 4200000, 0.86, 'medium', 'Есть риск деградации на новых схемах мошенничества.', 'medium', 'Снижение подтвержденного fraud-rate и ускорение ручной проверки.', 'Требует регулярного мониторинга drift.', 'ДИБ'),
('НейроАнтифрод Next', 'internal_new', 1, 1, 'anti_fraud', 'fraud_detection', 'Новая внутренняя модель для выявления сложных мошеннических цепочек.', 'Гибридный графовый и табличный подход для поиска связанных подозрительных операций. Предназначена для пилотного сравнения с текущей антифрод-моделью.', 'prototype', 'graph neural network + boosting', 'transactions, client graph, device graph', 'fraud probability, suspicious cluster', 'GPU for training, CPU inference service', 220, 18.00, 5100000, 0.91, 'high', 'Высокая сложность объяснения решений и требования к качеству графовых данных.', 'high', 'Потенциальное снижение потерь от мошенничества на тестовом контуре.', 'Не доказана стабильность на полном потоке операций.', 'Центр данных и ИИ'),
('Open Fraud Analytics Baseline', 'open_source', 5, 1, 'anti_fraud', 'fraud_detection', 'Открытый baseline-подход для fraud detection.', 'Демонстрационный адаптер к открытым алгоритмам аномалий и классификации. Используется как недорогая альтернатива для сравнения стоимости и качества.', 'pilot', 'isolation forest + logistic regression', 'transactions', 'anomaly score, fraud probability', 'Small CPU instance', 310, 5.40, 1300000, 0.74, 'medium', 'Ограниченная точность и необходимость адаптации к банковским данным.', 'medium', 'Снижение стоимости экспериментов и быстрый benchmark.', 'Не рекомендуется как единственный production-контур.', 'Центр данных и ИИ'),
('SupportBot GPB', 'internal_existing', 2, 2, 'customer_support', 'chatbot', 'Чат-бот первой линии клиентской поддержки.', 'Отвечает на типовые вопросы, собирает контекст и переводит сложные обращения оператору.', 'production', 'LLM + retrieval', 'chat messages, FAQ, product docs', 'answer, escalation reason', 'LLM gateway, vector database', 850, 42.00, 6200000, 0.82, 'medium', 'Риск некорректного ответа без проверки источников.', 'medium', 'Снижение нагрузки на операторов и ускорение ответа клиенту.', 'Нужна база знаний и контроль качества ответов.', 'Розничный бизнес'),
('Voice Queue Assistant', 'internal_new', 3, 3, 'call_center', 'voice_assistant', 'Голосовой ассистент для удержания клиента в очереди.', 'Определяет тему звонка, собирает первичные данные и предлагает быстрые действия до подключения оператора.', 'pilot', 'speech-to-text + intent classifier', 'call audio, IVR events, CRM context', 'intent, summary, routing tag', 'STT service, CPU inference, telephony integration', 1200, 55.00, 7400000, 0.79, 'medium', 'Риск ошибок распознавания речи и негативного клиентского опыта.', 'high', 'Снижение доли сброшенных звонков и времени оператора.', 'Требует интеграции с телефонией.', 'Контактный центр'),
('Client Request Classifier', 'internal_existing', 2, 2, 'customer_support', 'classification', 'Классификатор тем клиентских обращений.', 'Маршрутизирует обращения по темам, приоритетам и ответственным линиям поддержки.', 'production', 'transformer classifier', 'chat text, email text, call transcript', 'topic, priority, route', 'CPU inference service', 180, 9.80, 1800000, 0.88, 'low', 'Небольшой риск неверной маршрутизации.', 'low', 'Сокращение ручной сортировки обращений.', 'Требует переобучения при появлении новых продуктов.', 'Розничный бизнес'),
('Call Load Forecaster', 'internal_new', 3, 3, 'call_center', 'forecasting', 'Модель прогнозирования нагрузки на колл-центр.', 'Прогнозирует поток звонков по часам и помогает планировать смены операторов.', 'prototype', 'time series ensemble', 'call logs, calendar, campaign events', 'call volume forecast', 'CPU batch job', 90, 4.20, 900000, 0.81, 'low', 'Риск ошибки прогноза при нестандартных событиях.', 'medium', 'Оптимизация расписания и снижение времени ожидания.', 'Нужны исторические данные по акциям и инцидентам.', 'Контактный центр'),
('Retail Score Compact', 'internal_existing', 2, 4, 'scoring', 'credit_scoring', 'Модель кредитного скоринга для розничных заявок.', 'Оценивает риск дефолта по обезличенным финансовым признакам и истории взаимодействий.', 'production', 'gradient boosting scorecard', 'credit application, bureau-like aggregates', 'risk score, decision band', 'CPU inference, model registry', 160, 14.00, 3600000, 0.84, 'high', 'Регуляторные требования к объяснимости и мониторингу fairness.', 'high', 'Стабильная оценка риска и сокращение ручной проверки.', 'Демо не использует реальные кредитные истории.', 'Розничный бизнес'),
('Doc Extractor AI', 'internal_new', 4, 5, 'documents', 'document_extraction', 'Извлечение реквизитов из документов.', 'Распознает поля в заявлениях, справках и сканах, отмечает документы для ручной проверки.', 'pilot', 'OCR + layout transformer', 'document scans, pdf, images', 'extracted fields, confidence', 'OCR service, GPU optional', 950, 28.00, 2500000, 0.80, 'medium', 'Риск ошибки распознавания в плохих сканах.', 'medium', 'Снижение ручного ввода и ускорение обработки заявок.', 'Качество зависит от сканов и шаблонов документов.', 'Операционный блок'),
('Sentiment Radar', 'open_source', 5, 6, 'client_sentiment', 'sentiment_analysis', 'Модель анализа тональности обращений.', 'Оценивает настроение клиента по текстам чатов и транскриптам звонков, выделяет критичные обращения.', 'pilot', 'ruBERT sentiment classifier', 'chat messages, call transcripts', 'sentiment, escalation flag', 'CPU inference service', 240, 6.30, 1100000, 0.76, 'low', 'Возможны ошибки на сарказме и коротких фразах.', 'low', 'Быстрое выявление негативных обращений.', 'Нужна калибровка на банковской терминологии.', 'Центр данных и ИИ');

INSERT INTO initiative_metrics (initiative_id, metric_definition_id, metric_value, source)
SELECT i.id, m.id, v.value, 'demo_seed'
FROM ai_initiatives i
JOIN metric_definitions m ON true
JOIN (VALUES
('GPB Fraud Shield v2', 'NPV', 96.0), ('GPB Fraud Shield v2', 'PI', 1.74), ('GPB Fraud Shield v2', 'DPP', 14.0), ('GPB Fraud Shield v2', 'ARR', 28.0),
('НейроАнтифрод Next', 'NPV', 138.0), ('НейроАнтифрод Next', 'PI', 1.92), ('НейроАнтифрод Next', 'DPP', 18.0), ('НейроАнтифрод Next', 'ARR', 34.0),
('Open Fraud Analytics Baseline', 'NPV', 42.0), ('Open Fraud Analytics Baseline', 'PI', 1.31), ('Open Fraud Analytics Baseline', 'DPP', 11.0), ('Open Fraud Analytics Baseline', 'ARR', 18.0),
('SupportBot GPB', 'NPV', 74.0), ('SupportBot GPB', 'PI', 1.56), ('SupportBot GPB', 'DPP', 16.0), ('SupportBot GPB', 'ARR', 24.0),
('Voice Queue Assistant', 'NPV', 68.0), ('Voice Queue Assistant', 'PI', 1.44), ('Voice Queue Assistant', 'DPP', 19.0), ('Voice Queue Assistant', 'ARR', 21.0),
('Client Request Classifier', 'NPV', 53.0), ('Client Request Classifier', 'PI', 1.63), ('Client Request Classifier', 'DPP', 10.0), ('Client Request Classifier', 'ARR', 25.0),
('Call Load Forecaster', 'NPV', 37.0), ('Call Load Forecaster', 'PI', 1.42), ('Call Load Forecaster', 'DPP', 9.0), ('Call Load Forecaster', 'ARR', 19.0),
('Retail Score Compact', 'NPV', 112.0), ('Retail Score Compact', 'PI', 1.69), ('Retail Score Compact', 'DPP', 17.0), ('Retail Score Compact', 'ARR', 27.0),
('Doc Extractor AI', 'NPV', 59.0), ('Doc Extractor AI', 'PI', 1.51), ('Doc Extractor AI', 'DPP', 13.0), ('Doc Extractor AI', 'ARR', 22.0),
('Sentiment Radar', 'NPV', 28.0), ('Sentiment Radar', 'PI', 1.24), ('Sentiment Radar', 'DPP', 12.0), ('Sentiment Radar', 'ARR', 16.0)
) AS v(initiative_name, metric_code, value) ON v.initiative_name = i.name AND v.metric_code = m.code;

INSERT INTO risk_assessments (initiative_id, risk_category, risk_level, description, mitigation_measures)
SELECT id, 'Качество данных', risk_level, 'Демо-оценка чувствительна к полноте и свежести тестовых данных.', 'Ввести мониторинг качества данных и регулярную валидацию метрик.' FROM ai_initiatives;

INSERT INTO test_call_records (client_id, call_datetime, duration_seconds, waiting_time_seconds, dropped_before_operator, topic, transcript, operator_id, sentiment, resolution_status) VALUES
('C-DEMO-001', now() - interval '5 days', 340, 210, false, 'Блокировка карты', 'Клиент просил срочно снять блокировку после подозрительной операции.', 'OP-17', 'neutral', 'resolved'),
('C-DEMO-002', now() - interval '4 days', 45, 180, true, 'Ипотека', 'Клиент не дождался оператора.', null, 'negative', 'dropped'),
('C-DEMO-003', now() - interval '3 days', 510, 95, false, 'Мобильный банк', 'Клиент сообщил о проблеме входа в приложение.', 'OP-08', 'negative', 'resolved'),
('C-DEMO-004', now() - interval '2 days', 73, 240, true, 'Кредитная карта', 'Клиент отключился до ответа оператора.', null, 'negative', 'dropped'),
('C-DEMO-005', now() - interval '1 day', 260, 60, false, 'Перевод', 'Клиент уточнял статус перевода и лимиты.', 'OP-11', 'positive', 'resolved');

INSERT INTO test_chatbot_dialogs (client_id, dialog_datetime, channel, topic, messages_json, resolved_by_bot, transferred_to_operator, satisfaction_score) VALUES
('C-DEMO-006', now() - interval '5 days', 'mobile_app', 'Справка по карте', '[{"role":"client","text":"Как узнать реквизиты карты?"},{"role":"bot","text":"Откройте раздел Реквизиты."}]', true, false, 5),
('C-DEMO-007', now() - interval '4 days', 'web', 'Оспаривание операции', '[{"role":"client","text":"Я не совершал эту покупку"},{"role":"bot","text":"Передаю обращение специалисту безопасности."}]', false, true, 3),
('C-DEMO-008', now() - interval '2 days', 'mobile_app', 'Кредит', '[{"role":"client","text":"Почему отказали в кредите?"},{"role":"bot","text":"Передам запрос оператору."}]', false, true, 2),
('C-DEMO-009', now() - interval '1 day', 'web', 'Вклад', '[{"role":"client","text":"Какая ставка по вкладу?"},{"role":"bot","text":"Показываю актуальные условия."}]', true, false, 4);

INSERT INTO test_transactions (client_id, transaction_datetime, amount, currency, merchant_category, country, device_fingerprint, is_suspicious, is_confirmed_fraud, fraud_type) VALUES
('C-DEMO-010', now() - interval '7 days', 1250.00, 'RUB', 'grocery', 'RU', 'dev-a1', false, false, null),
('C-DEMO-011', now() - interval '6 days', 98000.00, 'RUB', 'electronics', 'TR', 'dev-new-77', true, true, 'new_device_high_amount'),
('C-DEMO-012', now() - interval '5 days', 4500.00, 'RUB', 'transport', 'RU', 'dev-b2', false, false, null),
('C-DEMO-013', now() - interval '3 days', 62000.00, 'RUB', 'online_services', 'KZ', 'dev-new-21', true, false, 'geo_velocity'),
('C-DEMO-014', now() - interval '2 days', 143000.00, 'RUB', 'cash_withdrawal', 'RU', 'dev-cash-9', true, true, 'cashout_after_login_change');

INSERT INTO test_fraud_patterns (name, description, pattern_type, related_features, severity, example_json) VALUES
('Новый девайс и крупная сумма', 'Операция с нового устройства с суммой выше обычного профиля клиента.', 'device_amount', 'device_fingerprint, amount, merchant_category', 'high', '{"amount":98000,"country":"TR"}'),
('Смена входа и снятие наличных', 'После смены устройства или логина следует крупное снятие.', 'account_takeover', 'login_change, cash_withdrawal, amount', 'critical', '{"amount":143000,"channel":"atm"}'),
('Геоскорость', 'Несовместимые географические точки операций за короткий период.', 'geo_velocity', 'country, transaction_datetime', 'medium', '{"countries":["RU","KZ"],"hours":2}');

INSERT INTO test_credit_applications (application_id, monthly_income, requested_amount, term_months, debt_load, decision, default_risk_bucket) VALUES
('APP-DEMO-001', 145000, 950000, 36, 0.31, 'approved', 'low'),
('APP-DEMO-002', 82000, 1300000, 60, 0.58, 'manual_review', 'medium'),
('APP-DEMO-003', 61000, 900000, 48, 0.72, 'declined', 'high');

INSERT INTO test_documents (document_type, pages_count, has_scan_defects, extracted_fields_json, manual_review_required) VALUES
('Заявление на кредит', 4, false, '{"fio":"demo","amount":"950000","term":"36"}', false),
('Справка о доходах', 2, true, '{"income":"partially_detected"}', true),
('Анкета клиента', 6, false, '{"fields_detected":42,"confidence":0.91}', false);
