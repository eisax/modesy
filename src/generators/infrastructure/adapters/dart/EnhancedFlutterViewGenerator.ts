/**
 * Modesy - Multi-Language Code Generator
 * Written by Kudah Ndhlovu
 * 
 * This file generates enhanced Flutter view widgets with advanced UI features,
 * validation, and metadata-driven layouts from SQL table definitions.
 */

import { Table } from "../../../../parser";
import { toPascal, toCamel } from "../../../domain/value-objects/StringUtils";
import { TableMetadata, FieldMetadata } from "../../../../metadata";

export function generateEnhancedFlutterView(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  const displayName = tableMetadata?.displayName || className;
  
  return `import 'package:flutter/material.dart';
import '../controllers/${t.name}_controller.dart';
import '../models/${t.name}_model.dart';
${tableMetadata?.fields ? generateImportsForRelations(tableMetadata) : ''}

class ${className}View extends StatefulWidget {
  final ${className}Controller controller;

  const ${className}View({Key? key, required this.controller}) : super(key: key);

  @override
  State<${className}View> createState() => _${className}ViewState();
}

class _${className}ViewState extends State<${className}View> {
  List<${className}> _items = [];
  bool _isLoading = true;
  String _searchQuery = '';
  final TextEditingController _searchController = TextEditingController();

  @override
  void initState() {
    super.initState();
    _loadItems();
  }

  @override
  void dispose() {
    _searchController.dispose();
    super.dispose();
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

  Future<void> _searchItems() async {
    if (_searchQuery.isEmpty) {
      _loadItems();
      return;
    }
    
    try {
      final items = await widget.controller.search${className}s(_searchQuery);
      setState(() {
        _items = items;
      });
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text('Error searching ${t.name}s: \$e')),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('${displayName} Management'),
        ${tableMetadata?.ui?.icon ? `leading: Icon(${tableMetadata.ui.icon}),` : ''}
        ${tableMetadata?.ui?.color ? `backgroundColor: ${tableMetadata.ui.color},` : ''}
        actions: [
          IconButton(
            icon: Icon(Icons.search),
            onPressed: () {
              showSearch(
                context: context,
                delegate: ${className}SearchDelegate(widget.controller),
              );
            },
          ),
          IconButton(
            icon: Icon(Icons.add),
            onPressed: () => _showCreateDialog(),
          ),
        ],
      ),
      body: _isLoading
          ? Center(child: CircularProgressIndicator())
          : _items.isEmpty
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.inbox, size: 64, color: Colors.grey),
                      SizedBox(height: 16),
                      Text('No ${t.name}s found'),
                      SizedBox(height: 8),
                      Text('Tap + to create a new ${t.name}'),
                    ],
                  ),
                )
              : Column(
                  children: [
                    Padding(
                      padding: EdgeInsets.all(16),
                      child: TextField(
                        controller: _searchController,
                        decoration: InputDecoration(
                          hintText: 'Search ${t.name}s...',
                          prefixIcon: Icon(Icons.search),
                          suffixIcon: _searchController.text.isNotEmpty
                              ? IconButton(
                                  icon: Icon(Icons.clear),
                                  onPressed: () {
                                    _searchController.clear();
                                    _searchQuery = '';
                                    _loadItems();
                                  },
                                )
                              : null,
                          border: OutlineInputBorder(
                            borderRadius: BorderRadius.circular(8),
                          ),
                        ),
                        onChanged: (value) {
                          setState(() {
                            _searchQuery = value;
                          });
                          if (value.length > 2) {
                            _searchItems();
                          } else if (value.isEmpty) {
                            _loadItems();
                          }
                        },
                      ),
                    ),
                    Expanded(
                      child: ListView.builder(
                        itemCount: _items.length,
                        itemBuilder: (context, index) {
                          final item = _items[index];
                          return ${generateListItem(t, tableMetadata)};
                        },
                      ),
                    ),
                  ],
                ),
      floatingActionButton: FloatingActionButton(
        onPressed: () => _showCreateDialog(),
        child: Icon(Icons.add),
        tooltip: 'Add ${t.name}',
      ),
    );
  }

  void _showCreateDialog() {
    showDialog(
      context: context,
      builder: (context) => ${className}CreateDialog(
        controller: widget.controller,
        onCreated: () {
          _loadItems();
          Navigator.of(context).pop();
        },
      ),
    );
  }

  void _showEditDialog(${className} item) {
    showDialog(
      context: context,
      builder: (context) => ${className}EditDialog(
        controller: widget.controller,
        item: item,
        onUpdated: () {
          _loadItems();
          Navigator.of(context).pop();
        },
      ),
    );
  }

  void _showDeleteDialog(${className} item) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: Text('Delete ${t.name}'),
        content: Text('Are you sure you want to delete this ${t.name}?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: Text('Cancel'),
          ),
          TextButton(
            onPressed: () async {
              try {
                await widget.controller.delete${className}(item.id);
                _loadItems();
                Navigator.of(context).pop();
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('${t.name} deleted successfully')),
                );
              } catch (e) {
                ScaffoldMessenger.of(context).showSnackBar(
                  SnackBar(content: Text('Error deleting ${t.name}: \$e')),
                );
              }
            },
            child: Text('Delete'),
          ),
        ],
      ),
    );
  }
}

class ${className}SearchDelegate extends SearchDelegate {
  final ${className}Controller controller;

  ${className}SearchDelegate(this.controller);

  @override
  List<Widget> buildActions(BuildContext context) {
    return [
      IconButton(
        icon: Icon(Icons.clear),
        onPressed: () {
          query = '';
        },
      ),
    ];
  }

  @override
  Widget buildLeading(BuildContext context) {
    return IconButton(
      icon: Icon(Icons.arrow_back),
      onPressed: () {
        close(context, null);
      },
    );
  }

  @override
  Widget buildResults(BuildContext context) {
    return FutureBuilder<List<${className}>>(
      future: controller.search${className}s(query),
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return Center(child: CircularProgressIndicator());
        }
        
        if (snapshot.hasError) {
          return Center(child: Text('Error: \${snapshot.error}'));
        }
        
        final items = snapshot.data ?? [];
        return ListView.builder(
          itemCount: items.length,
          itemBuilder: (context, index) {
            final item = items[index];
            return ListTile(
              title: Text(item.toString()),
              onTap: () {
                close(context, item);
              },
            );
          },
        );
      },
    );
  }

  @override
  Widget buildSuggestions(BuildContext context) {
    return Container();
  }
}

class ${className}CreateDialog extends StatefulWidget {
  final ${className}Controller controller;
  final VoidCallback onCreated;

  const ${className}CreateDialog({
    Key? key,
    required this.controller,
    required this.onCreated,
  }) : super(key: key);

  @override
  State<${className}CreateDialog> createState() => _${className}CreateDialogState();
}

class _${className}CreateDialogState extends State<${className}CreateDialog> {
  final _formKey = GlobalKey<FormState>();
  final Map<String, TextEditingController> _controllers = {};
  final Map<String, String?> _errors = {};

  @override
  void initState() {
    super.initState();
    ${generateFormControllers(t, tableMetadata)}
  }

  @override
  void dispose() {
    _controllers.values.forEach((controller) => controller.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text('Create ${t.name}'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ${generateFormFields(t, tableMetadata)}
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: _createItem,
          child: Text('Create'),
        ),
      ],
    );
  }

  void _createItem() async {
    if (_formKey.currentState!.validate()) {
      try {
        final data = <String, dynamic>{};
        ${generateFormDataExtraction(t, tableMetadata)}
        
        await widget.controller.create${className}(${className}.fromJson(data));
        widget.onCreated();
      } catch (e) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error creating ${t.name}: \$e')),
        );
      }
    }
  }
}

class ${className}EditDialog extends StatefulWidget {
  final ${className}Controller controller;
  final ${className} item;
  final VoidCallback onUpdated;

  const ${className}EditDialog({
    Key? key,
    required this.controller,
    required this.item,
    required this.onUpdated,
  }) : super(key: key);

  @override
  State<${className}EditDialog> createState() => _${className}EditDialogState();
}

class _${className}EditDialogState extends State<${className}EditDialog> {
  final _formKey = GlobalKey<FormState>();
  final Map<String, TextEditingController> _controllers = {};

  @override
  void initState() {
    super.initState();
    ${generateEditFormControllers(t, tableMetadata)}
  }

  @override
  void dispose() {
    _controllers.values.forEach((controller) => controller.dispose());
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text('Edit ${t.name}'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              ${generateFormFields(t, tableMetadata)}
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
          onPressed: () => Navigator.of(context).pop(),
          child: Text('Cancel'),
        ),
        ElevatedButton(
          onPressed: _updateItem,
          child: Text('Update'),
        ),
      ],
    );
  }

  void _updateItem() async {
    if (_formKey.currentState!.validate()) {
      try {
        final data = <String, dynamic>{};
        ${generateFormDataExtraction(t, tableMetadata)}
        
        await widget.controller.update${className}(widget.item.id, ${className}.fromJson(data));
        widget.onUpdated();
      } catch (e) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error updating ${t.name}: \$e')),
        );
      }
    }
  }
}`;
}

function generateImportsForRelations(tableMetadata: TableMetadata): string {
  const relations = Object.values(tableMetadata.fields).filter(f => f.relation);
  if (relations.length === 0) return '';
  
  return relations.map(r => `import '../models/${r.relation!.targetTable}_model.dart';`).join('\n');
}

function generateListItem(t: Table, tableMetadata?: TableMetadata): string {
  const className = toPascal(t.name);
  const primaryKey = t.columns.find(col => col.isPrimary)?.name || 'id';
  
  return `Card(
        margin: EdgeInsets.symmetric(horizontal: 16, vertical: 4),
        child: ListTile(
          title: Text(item.${primaryKey}.toString()),
          subtitle: Text('${t.name} details'),
          trailing: PopupMenuButton(
            itemBuilder: (context) => [
              PopupMenuItem(
                value: 'edit',
                child: Row(
                  children: [
                    Icon(Icons.edit),
                    SizedBox(width: 8),
                    Text('Edit'),
                  ],
                ),
              ),
              PopupMenuItem(
                value: 'delete',
                child: Row(
                  children: [
                    Icon(Icons.delete),
                    SizedBox(width: 8),
                    Text('Delete'),
                  ],
                ),
              ),
            ],
            onSelected: (value) {
              if (value == 'edit') {
                _showEditDialog(item);
              } else if (value == 'delete') {
                _showDeleteDialog(item);
              }
            },
          ),
          onTap: () => _showEditDialog(item),
        ),
      )`;
}

function generateFormControllers(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.ui?.hidden) return;
    
    out += `    _controllers['${column.name}'] = TextEditingController();\n`;
  });
  return out;
}

function generateEditFormControllers(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.ui?.hidden) return;
    
    out += `    _controllers['${column.name}'] = TextEditingController(text: widget.item.${column.name}?.toString() ?? '');\n`;
  });
  return out;
}

function generateFormFields(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.ui?.hidden) return;
    
    const label = fieldMetadata?.ui?.label || column.name;
    const placeholder = fieldMetadata?.ui?.placeholder || '';
    const helpText = fieldMetadata?.ui?.helpText || '';
    const fieldType = fieldMetadata?.ui?.type || 'text';
    const required = fieldMetadata?.validation?.required ?? (column.isPrimary || !column.name.includes('_at'));
    
    out += `              SizedBox(height: 16),\n`;
    out += `              ${generateFormField(column, fieldMetadata, label, placeholder, helpText, fieldType, required)}\n`;
  });
  return out;
}

function generateFormField(column: any, fieldMetadata: FieldMetadata | undefined, label: string, placeholder: string, helpText: string, fieldType: string, required: boolean): string {
  const controller = `_controllers['${column.name}']`;
  
  switch (fieldType) {
    case 'textarea':
      return `TextFormField(
                controller: $controller,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                ),
                maxLines: ${fieldMetadata?.ui?.rows || 3},
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  return null;
                },
              )`;
    
    case 'email':
      return `TextFormField(
                controller: $controller,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.email),
                ),
                keyboardType: TextInputType.emailAddress,
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  if (value != null && value.isNotEmpty && !RegExp(r'^[a-zA-Z0-9._%-]+@[a-z0-9.-]+\\.[a-z]{2,4}\$').hasMatch(value)) {
                    return 'Please enter a valid email address';
                  }
                  return null;
                },
              )`;
    
    case 'phone':
      return `TextFormField(
                controller: $controller,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.phone),
                ),
                keyboardType: TextInputType.phone,
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  return null;
                },
              )`;
    
    case 'number':
      return `TextFormField(
                controller: $controller,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                ),
                keyboardType: TextInputType.number,
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  return null;
                },
              )`;
    
    case 'password':
      return `TextFormField(
                controller: $controller,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                  prefixIcon: Icon(Icons.lock),
                ),
                obscureText: true,
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  return null;
                },
              )`;
    
    case 'select':
      return `DropdownButtonFormField<String>(
                value: $controller.text.isNotEmpty ? $controller.text : null,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                ),
                items: ${generateSelectOptions(fieldMetadata)},
                onChanged: (value) {
                  $controller.text = value ?? '';
                },
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  return null;
                },
              )`;
    
    default:
      return `TextFormField(
                controller: $controller,
                decoration: InputDecoration(
                  labelText: '$label',
                  hintText: '${placeholder}',
                  helperText: '${helpText}',
                  border: OutlineInputBorder(),
                ),
                validator: (value) {
                  if ($required && (value == null || value.isEmpty)) {
                    return '$label is required';
                  }
                  return null;
                },
              )`;
  }
}

function generateSelectOptions(fieldMetadata: FieldMetadata | undefined): string {
  if (!fieldMetadata?.ui?.options) {
    return `[
                  DropdownMenuItem(value: 'option1', child: Text('Option 1')),
                  DropdownMenuItem(value: 'option2', child: Text('Option 2')),
                ]`;
  }
  
  return `[
                  ${fieldMetadata.ui.options.map(option => 
                    `DropdownMenuItem(value: '${option.value}', child: Text('${option.label}'))`
                  ).join(',\n                  ')}
                ]`;
}

function generateFormDataExtraction(t: Table, tableMetadata?: TableMetadata): string {
  let out = '';
  t.columns.forEach(column => {
    const fieldMetadata = tableMetadata?.fields[column.name];
    if (fieldMetadata?.ui?.hidden) return;
    
    const dartType = getDartType(column.protoType);
    out += `        data['${column.name}'] = ${getFormDataConversion(column, fieldMetadata)};\n`;
  });
  return out;
}

function getDartType(protoType: string): string {
  switch (protoType) {
    case 'string':
      return 'String';
    case 'int32':
    case 'int64':
      return 'int';
    case 'double':
    case 'float':
      return 'double';
    case 'bool':
      return 'bool';
    default:
      return 'String';
  }
}

function getFormDataConversion(column: any, fieldMetadata: FieldMetadata | undefined): string {
  const controller = `_controllers['${column.name}']!.text`;
  
  switch (column.protoType) {
    case 'string':
      return controller;
    case 'int32':
    case 'int64':
      return `int.tryParse($controller) ?? 0`;
    case 'double':
    case 'float':
      return `double.tryParse($controller) ?? 0.0`;
    case 'bool':
      return `$controller.toLowerCase() == 'true'`;
    default:
      return controller;
  }
}
