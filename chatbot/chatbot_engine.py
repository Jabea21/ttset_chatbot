from .models import BotSetting, ChatRule


def get_welcome_message():
    return BotSetting.get_value(
        'welcome_message',
        default='Hello, welcome to TTSET GLOBAL LTD. How can I help you today?'
    )


def get_fallback_message():
    return BotSetting.get_value(
        'fallback_message',
        default='Sorry, I do not understand that yet. Please contact TTSET GLOBAL LTD for more help.'
    )


def find_response(message: str):
    normalized = (message or '').strip().lower()
    if not normalized:
        return get_fallback_message(), ''

    words = normalized.split()
    rules = ChatRule.objects.filter(is_active=True)
    for rule in rules:
        keyword = rule.keyword.strip().lower()
        if not keyword:
            continue
        # Exact substring match
        if keyword in normalized:
            return rule.response, rule.keyword
        # Word-level prefix match (handles related forms like located/location, service/services)
        for word in words:
            min_len = min(len(word), len(keyword))
            if min_len >= 4:
                prefix_len = min(5, min_len)
                if word[:prefix_len] == keyword[:prefix_len]:
                    return rule.response, rule.keyword
    return get_fallback_message(), ''
