import 'package:flutter_riverpod/flutter_riverpod.dart';

// Stores and manages the counter's state.
// The initial counter value is 0.
final counterProvider = StateProvider<int>((ref) {
  return 0;
});