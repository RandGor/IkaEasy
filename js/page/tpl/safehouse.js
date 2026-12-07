import Parent from './dummy.js';
import { getItem, getInt, setItem, formatNumber } from '../../utils.js';

const REPORT = 'table.reportTable.resourcesTable';
const COLUMN = 'ikaeasy-safehouse-column';

function resourceRows($table) {
    return $(Array.from($table[0].rows)).filter((_, row) =>
        row.querySelector('.unitname img') && $(row).children('td.count').not('.js-resource').length
    );
}

function targetCity($table) {
    const href = $table.closest('tr.report').prev().not('.report').find('.targetCity a').attr('href');
    return href?.match(/[?&]selectCity=(\d+)(?:[&#]|$)/)?.[1];
}

function warehouseLevel(field) {
    if (!field.validity.valid) return null;
    return field.value === '' ? 0 : field.valueAsNumber;
}

class Page extends Parent {
    async init() {
        this.ikariamPremiumToggle(['#tabReports .archiveButton .ambrosia']);
        this.templatePromise ??= this.render('safehouse');
        const template = await this.templatePromise;
        if (this.closed) return;

        const root = document.getElementById('safehouse') || document.getElementById('tabReports')?.parentElement || document.body;
        if (this.root !== root) {
            this.detach();
            this.root = root;
            $(root).on('input.ikaeasySafehouse', REPORT + ' .js-warehouse', event => {
                const input = event.target;
                const $table = $(input).closest(REPORT);
                const city = targetCity($table);
                const level = warehouseLevel(input);
                if (level === null) return;
                if (!city) {
                    delete input.dataset.ikaeasyCity;
                    this.refreshResourcesReports($table);
                    return;
                }
                setItem('warehouse-level', {...getItem('warehouse-level'), [city]: level});

                // Reports about the same target share its warehouse level.
                $(root).find(REPORT + ' .js-warehouse').each((_, field) => {
                    const $report = $(field).closest(REPORT);
                    if (targetCity($report) !== city) return;
                    field.dataset.ikaeasyCity = city;
                    if (field !== input) field.value = level;
                    this.refreshResourcesReports($report);
                });
            }).on('change.ikaeasySafehouse', REPORT + ' .js-idle', event => {
                this.refreshResourcesReports($(event.target).closest(REPORT));
            });

            this.observer = new MutationObserver(changes => {
                const tables = new Set();
                for (const change of changes) {
                    const el = change.target.nodeType === 1 ? change.target : change.target.parentElement;
                    if (!el || el.closest('.js-resource, .js-result-1, .js-result-2')) continue;
                    const table = el.closest(REPORT);
                    if (table) tables.add(table);
                    // The city link lives in the row just before the report.
                    const details = el.closest('tr')?.nextElementSibling;
                    if (details?.matches('tr.report')) {
                        details.querySelectorAll(REPORT).forEach(item => tables.add(item));
                    }
                    if (Array.from(change.removedNodes).some(node => node.nodeName === 'TR')) {
                        const next = change.nextSibling;
                        const row = next?.nodeType === 1 ? next : next?.nextElementSibling;
                        if (row?.matches('tr.report')) {
                            row.querySelectorAll(REPORT).forEach(item => tables.add(item));
                        }
                    }
                    for (const node of change.addedNodes) {
                        if (node.nodeType !== 1) continue;
                        if (node.matches(REPORT)) tables.add(node);
                        node.querySelectorAll(REPORT).forEach(item => tables.add(item));
                        if (node.matches('tr') && node.nextElementSibling?.matches('tr.report')) {
                            node.nextElementSibling.querySelectorAll(REPORT).forEach(item => tables.add(item));
                        }
                    }
                }
                this.updateTables(tables, template);
            });
            this.observer.observe(root, {
                childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['href']
            });
        }
        this.updateTables(root.querySelectorAll(REPORT), template);
    }

    updateTables(tables, template) {
        for (const table of tables) {
            if (!this.root.contains(table)) continue;
            try {
                this.updateTable($(table), template);
            } catch (error) {
                console.warn('IkaEasy: cannot update espionage report', error);
            }
        }
    }

    updateTable($table, template) {
        const city = targetCity($table);
        const $rows = resourceRows($table);
        const $header = $($table[0].rows[0]);
        const title = LANGUAGE.getLocalizedString('safehouse_available_steal');
        const $columns = $header.children('th').filter((_, th) =>
            th.classList.contains(COLUMN) || th.textContent.trim() === title
        );
        if (!$rows.length || !$header.children('th').length) {
            $columns.remove();
            $table.find('td.js-resource').remove();
            $table.find('.js-warehouse, .js-idle, .js-result-1, .js-result-2').closest('tr').remove();
            return;
        }

        // All DOM changes are synchronous once the template is ready.
        $columns.slice(1).remove();
        if (!$columns.length) $('<th class="count">').addClass(COLUMN).text(title).appendTo($header);
        else $columns.first().addClass(COLUMN);

        // Older versions also added result cells to the calculator controls.
        $(Array.from($table[0].rows)).not($rows).children('td.js-resource').remove();
        $rows.each((_, row) => {
            const $cells = $(row).children('td.js-resource');
            $cells.slice(1).remove();
            if (!$cells.length) $(row).append('<td class="count js-resource"></td>');
        });

        const $levels = $table.find('.js-warehouse');
        const $idle = $table.find('.js-idle');
        if ($levels.length !== 1 || $idle.length !== 1) {
            const checked = $idle.first().prop('checked');
            $levels.add($idle).closest('tr').remove();
            $table.append(template);
            $table.find('.js-idle').prop('checked', !!checked);
        }
        const field = $table.find('.js-warehouse')[0];
        if (field.dataset.ikaeasyCity !== city) {
            if (city) {
                field.value = getItem('warehouse-level')?.[city] ?? 0;
                field.dataset.ikaeasyCity = city;
            } else {
                field.value = 0;
                delete field.dataset.ikaeasyCity;
            }
        }
        this.refreshResourcesReports($table, $rows);
    }

    refreshResourcesReports($table, $rows = resourceRows($table)) {
        const level = warehouseLevel($table.find('.js-warehouse')[0]);
        if (level === null) return;
        const idle = $table.find('.js-idle').prop('checked');
        const protectedResource = idle ? 15 + level * 80 : 100 + level * 480;
        let sum = 0;
        $rows.each((_, row) => {
            const count = getInt($(row).children('.count').not('.js-resource').first().text());
            const available = Math.max(0, count - protectedResource);
            sum += available;
            $(row).children('.js-resource').text(formatNumber(available));
        });
        $table.find('.js-result-1').text(LANGUAGE.getLocalizedString('safehouse_resources', {SUM: formatNumber(sum)}));
        $table.find('.js-result-2').text(LANGUAGE.getLocalizedString('safehouse_ships', {SHIPS: Math.ceil(sum / 500)}));
    }

    detach() {
        this.observer?.disconnect();
        if (this.root) $(this.root).off('.ikaeasySafehouse');
        this.root = null;
    }

    destroy() {
        this.closed = true;
        this.detach();
    }
}

export default Page;
