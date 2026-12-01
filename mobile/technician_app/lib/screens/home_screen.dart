
import 'package:material_ui/material_ui.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';

// Import the provider that stores our counter's state.
import '../providers/counter_provider.dart';

// ConsumerWidget allows this screen to access Riverpod providers.
class MyHomePage extends ConsumerWidget {
  const MyHomePage({super.key, required this.title});

  // The title is passed to this screen by its parent.
  final String title;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    // Listen to the counter provider.
    // The screen rebuilds whenever the counter value changes.
    final counter = ref.watch(counterProvider);

    return Scaffold(
      appBar: AppBar(
        // Display the title in the app bar.
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
        title: Text(title),
      ),
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Text('You have pushed the button this many times:'),

            // Display the current counter value.
            Text(
              '$counter',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        // Increment the counter when the button is pressed.
        onPressed: () {
          ref.read(counterProvider.notifier).state++;
        },
        tooltip: 'Increment',
        child: const Icon(Icons.add),
      ),
    );
  }
}
