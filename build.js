import { lookupCollection, lookupCollections } from "@iconify/json";
import {
  getIconsTree,
  parseIconSetAsync,
  validateIconSet,
} from "@iconify/utils";
import msgpack from "@msgpack/msgpack";
import { sentenceCase } from "change-case";
import { identity, isPlainObject, mapValues } from "es-toolkit";
import { size } from "es-toolkit/compat";
import { map, pick, pipe } from "es-toolkit/fp";
import { sort } from "fast-sort";
import has from "has-values";
import mapObject, { mapObjectSkip } from "map-obj";
import fs from "node:fs";
import path from "node:path";
import ProgressBar from "progress";
import spdxLicenseList from "spdx-license-list";
import pkg from "./package.json" with { type: "json" };

const dataDir = "data";

const sortKeys = (value, options = {}) => {
  const { order = "asc", deep = false, by } = options;

  return pipe(
    value,
    Object.entries,
    (a) => sort(a)[order](by),
    deep
      ? map(([a, b]) => [a, isPlainObject(b) ? sortKeys(b, options) : b])
      : identity,
    Object.fromEntries,
  );
};

const writeFileSync = (file, data) => {
  fs.writeFileSync(`${file}.msgpack`, msgpack.encode(data));
};

fs.copyFileSync(
  path.join("node_modules", "@iconify", "json", "collections.md"),
  "readme.md",
);

fs.rmSync(dataDir, {
  recursive: true,
  force: true,
});

fs.mkdirSync(dataDir);

const collections = await lookupCollections();

let totalIconCount = 0;

const progressBar = new ProgressBar(
  ":current/:total icon sets (:totalIconCount icons) :percent :etas | :iconSetName (:iconCount icons)",
  {
    total: size(collections),
  },
);

progressBar.interrupt(`@iconify/json v${pkg.devDependencies["@iconify/json"]}`);

writeFileSync(
  path.join(dataDir, "index"),
  pipe(
    await Promise.all(
      pipe(
        collections,
        Object.keys,
        map(async (name) => {
          const collection = collections[name];
          const iconSet = validateIconSet(await lookupCollection(name));
          const iconSetPath = path.join(dataDir, iconSet.prefix);

          delete collection.samples;

          fs.mkdirSync(iconSetPath, {
            recursive: true,
          });

          await parseIconSetAsync(iconSet, (iconName, iconData) => {
            writeFileSync(path.join(iconSetPath, iconName), iconData);
          });

          const iconSetEntry = [
            iconSet.prefix,
            {
              ...collection,
              chars: iconSet.chars ?? {},
              aliases: pipe(iconSet, getIconsTree, (a) =>
                mapObject(a, (a, b) => (has(b) ? [a, b] : mapObjectSkip)),
              ),
              categories: iconSet.categories ?? {},
              category: iconSet.info.category ?? "Uncategorised",
              grid: iconSet.info.height ?? "No grid / mixed grid",
              hasAnimations: Boolean(
                iconSet.info.tags?.includes("Contains Animations"),
              ),
              get license() {
                const license = iconSet.info.license;
                const defaultLicense = spdxLicenseList[license.spdx];

                return {
                  ...defaultLicense,
                  spdx: license.spdx,
                  url: license.url ?? defaultLicense.url,
                };
              },
              suffixes: mapValues(iconSet.suffixes ?? {}, (a) =>
                sentenceCase(a ?? ""),
              ),
              tags: sort(iconSet.info.tags ?? []).asc(),
              version: iconSet.info.version ?? "",
              prefixes: iconSet.prefixes ?? {},
              ...pipe(
                iconSet,
                pick([
                  "lastModified",
                  "prefix",
                  "left",
                  "provider",
                  "top",
                  "width",
                ]),
              ),
              icons: pipe(iconSet.icons, Object.keys, (a) => sort(a).asc()),
            },
          ];

          const iconCount = size(iconSetEntry[1].icons);

          totalIconCount += iconCount;

          progressBar.tick({
            iconSetName: iconSetEntry[1].name,
            iconCount,
            totalIconCount,
          });

          return iconSetEntry;
        }),
      ),
    ),
    Object.fromEntries,
    (a) =>
      sortKeys(a, {
        deep: true,
        by: ([, iconSet]) => iconSet.name,
      }),
  ),
);
