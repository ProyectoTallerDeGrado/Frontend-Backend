import 'dart:math' as math;

import '../../domain/entities/knowledge_match.dart';
import '../../domain/entities/knowledge_query.dart';
import 'local_knowledge_store.dart';

/// Los [limit] fragmentos de [index] más parecidos a [query] (similitud coseno,
/// por fuerza bruta: sobra para miles de fragmentos). [own] marca el origen.
List<KnowledgeMatch> searchIndex(
  StoredIndex index,
  List<double> query,
  int limit, {
  required String text,
  bool own = false,
  int? documentId,
}) {
  final qNorm = math.sqrt(query.fold<double>(0, (s, x) => s + x * x));
  if (qNorm == 0) return const [];
  final scored = <({KnowledgeMatch match, double rank})>[];
  final relevance = KnowledgeQuery(text);
  for (final doc in index.documents.values) {
    if (documentId != null && doc.id != documentId) continue;
    for (final f in doc.fragments) {
      if (f.norm == 0 || f.vector.length != query.length) continue;
      var dot = 0.0;
      for (var i = 0; i < query.length; i++) {
        dot += query[i] * f.vector[i];
      }
      final match = KnowledgeMatch(
        text: f.text,
        documentId: doc.id,
        title: doc.title,
        score: dot / (f.norm * qNorm),
        own: own,
      );
      scored.add((
        match: match,
        rank: documentId == null
            ? relevance.rank(match, minScore: 0)
            : match.score,
      ));
    }
  }
  scored.sort((a, b) => b.rank.compareTo(a.rank));
  return scored.take(limit).map((entry) => entry.match).toList();
}
