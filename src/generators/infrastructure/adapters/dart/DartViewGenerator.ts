/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates Flutter view widgets from SQL table definitions
 * with form layouts and UI components.
 */

import { Table } from "../../../../parser";
import { toPascal } from "../../../domain/value-objects/StringUtils";

export function generateFlutterView(t: Table): string {
  const className = toPascal(t.name);
  return `
import 'package:flutter/material.dart';
import '../controllers/${t.name}_controller.dart';
import '../models/${t.name}_model.dart';

class ${className}View extends StatefulWidget {
  final ${className}Controller controller;

  const ${className}View({Key? key, required this.controller}) : super(key: key);

  @override
  State<${className}View> createState() => _${className}ViewState();
}

class _${className}ViewState extends State<${className}View> {
  List<${className}> _items = [];
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadItems();
  }

  Future<void> _loadItems() async {
    try {
      final items = await widget.controller.getAll${className}s();
      setState(() {
        _items = items;
        _isLoading = false;
      });
    } catch (e) {
      setState(() {
        _isLoading = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error loading ${t.name}s: \$e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: Text('${className} View')),
      body: _isLoading
          ? Center(child: CircularProgressIndicator())
          : ListView.builder(
              itemCount: _items.length,
              itemBuilder: (context, index) {
                final item = _items[index];
                return ListTile(
                  title: Text(item.toJson().toString()),
                );
              },
            ),
    );
  }
}
`;
}
