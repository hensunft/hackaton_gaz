def search_open_models(query: str) -> list[dict[str, str]]:
    lowered = query.lower()
    if any(word in lowered for word in ["fraud", "мошен", "антифрод", "транзакц"]):
        return [
            {
                "title": "Open Fraud Analytics Baseline",
                "source": "mock_search",
                "summary": "Открытый baseline для аномалий и классификации транзакций.",
            }
        ]
    if any(word in lowered for word in ["чат", "поддерж", "оператор", "звон", "колл"]):
        return [
            {
                "title": "Open Contact Center NLP Toolkit",
                "source": "mock_search",
                "summary": "Открытые NLP-подходы для классификации обращений и анализа тональности.",
            }
        ]
    return [
        {
            "title": "General Open AI Evaluation Pattern",
            "source": "mock_search",
            "summary": "Заглушка будущего интернет-поиска по открытым ИИ-моделям.",
        }
    ]
