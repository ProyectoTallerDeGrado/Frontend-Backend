import 'knowledge_match.dart';

/// Ordena la evidencia semántica y da prioridad a códigos y términos exactos.
class KnowledgeQuery {
  KnowledgeQuery(String text)
    : _terms = _words(text),
      _identifiers = _codes(text);

  static final _identifier = RegExp(r'\b[a-z0-9]+(?:[-_/][a-z0-9]+)+\b');
  static final _digit = RegExp(r'\d');
  static final _separator = RegExp(r'[^a-z0-9]+');
  static const _stopWords = {
    'como',
    'cual',
    'cuales',
    'dame',
    'dime',
    'donde',
    'para',
    'sobre',
    'del',
    'las',
    'los',
    'una',
    'uno',
    'por',
    'que',
    'quiero',
    'puedo',
    'con',
    'sus',
    'mis',
    'este',
    'esta',
    'tiene',
    'tengo',
    'segun',
  };

  final Set<String> _terms;
  final Set<String> _identifiers;

  static String _normalize(String text) => text
      .toLowerCase()
      .replaceAll(RegExp('[áàä]'), 'a')
      .replaceAll(RegExp('[éèë]'), 'e')
      .replaceAll(RegExp('[íìï]'), 'i')
      .replaceAll(RegExp('[óòö]'), 'o')
      .replaceAll(RegExp('[úùü]'), 'u')
      .replaceAll('ñ', 'n');

  static Set<String> _words(String text) => {
    for (final word in _normalize(text).split(_separator))
      if (word.length >= 3 && !_stopWords.contains(word)) word,
  };

  static Set<String> _codes(String text) => {
    for (final match in _identifier.allMatches(_normalize(text)))
      if (_digit.hasMatch(match.group(0)!)) match.group(0)!,
  };

  double rank(KnowledgeMatch match, {double minScore = 0.45}) {
    final content = '${match.title} ${match.text}';
    if (_identifiers.isNotEmpty) {
      return _identifiers.difference(_codes(content)).isEmpty
          ? 2 + match.score
          : 0;
    }
    if (match.score < minScore) return 0;
    final shared = _terms.intersection(_words(content)).length;
    // Una similitud moderada sin términos comunes es evidencia débil.
    if (shared == 0 && match.score < 0.70) return 0;
    return match.score + (shared.clamp(0, 4) * 0.10);
  }
}
