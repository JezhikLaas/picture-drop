import { PathRules } from "./path-rules.mjs";

/**
 * World setting: folder template and file naming per kind of target.
 */
export class StorageDefinition extends foundry.abstract.DataModel {
  static defineSchema() {
    const { SchemaField, StringField } = foundry.data.fields;
    const fields = {};
    for (const [kind, entry] of Object.entries(PathRules.defaults())) {
      fields[kind] = new SchemaField({
        folder: new StringField({ required: true, blank: false, initial: entry.folder }),
        naming: new StringField({ required: true, choices: [...PathRules.NAMINGS], initial: entry.naming })
      });
    }
    return fields;
  }
}
