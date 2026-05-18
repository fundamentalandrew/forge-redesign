import { createApp } from 'vue';
import PrimeVue from 'primevue/config';
import ToastService from 'primevue/toastservice';
import Aura from '@primevue/themes/aura';

import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Textarea from 'primevue/textarea';
import Dialog from 'primevue/dialog';
import Toast from 'primevue/toast';
import Avatar from 'primevue/avatar';
import Tag from 'primevue/tag';
import Chip from 'primevue/chip';
import Badge from 'primevue/badge';
import ProgressBar from 'primevue/progressbar';
import SelectButton from 'primevue/selectbutton';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanels from 'primevue/tabpanels';
import TabPanel from 'primevue/tabpanel';
import Card from 'primevue/card';
import Menu from 'primevue/menu';
import Toolbar from 'primevue/toolbar';
import Tooltip from 'primevue/tooltip';
import Divider from 'primevue/divider';
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import ToggleSwitch from 'primevue/toggleswitch';

import 'primeicons/primeicons.css';
import './style.css';

import App from './App.vue';

const app = createApp(App);

app.use(PrimeVue, {
  theme: {
    preset: Aura,
    options: {
      prefix: 'p',
      darkModeSelector: '.dark',
      cssLayer: {
        name: 'primevue',
        order: 'tailwind-base, primevue, tailwind-utilities',
      },
    },
  },
  ripple: true,
});
app.use(ToastService);

app.directive('tooltip', Tooltip);

app.component('PButton', Button);
app.component('PInputText', InputText);
app.component('PTextarea', Textarea);
app.component('PDialog', Dialog);
app.component('PToast', Toast);
app.component('PAvatar', Avatar);
app.component('PTag', Tag);
app.component('PChip', Chip);
app.component('PBadge', Badge);
app.component('PProgressBar', ProgressBar);
app.component('PSelectButton', SelectButton);
app.component('PTabs', Tabs);
app.component('PTabList', TabList);
app.component('PTab', Tab);
app.component('PTabPanels', TabPanels);
app.component('PTabPanel', TabPanel);
app.component('PCard', Card);
app.component('PMenu', Menu);
app.component('PToolbar', Toolbar);
app.component('PDivider', Divider);
app.component('PIconField', IconField);
app.component('PInputIcon', InputIcon);
app.component('PToggleSwitch', ToggleSwitch);

app.mount('#app');
