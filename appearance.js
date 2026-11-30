// The Appearance choice in every felt footer: System, Light or Dark. The choice is saved in the
// sheet-theme cookie the public sites share (and in localStorage), so it holds here and on the
// experiments alike. The prepaint script in <head> has already stamped the saved appearance on
// the root; this keeps it live when the choice, the system setting or another tab changes it.
import {createAppearanceController} from '@doshi-experiments/design-system/theme';

const controller = createAppearanceController({root: document.documentElement, storageKey: 'sheet-theme', cookie: true});
for (const select of document.querySelectorAll('select[data-appearance]')) {
  select.value = controller.getPreference();
  select.addEventListener('change', () => controller.setPreference(select.value));
  controller.subscribe(({preference}) => {select.value = preference;});
}
