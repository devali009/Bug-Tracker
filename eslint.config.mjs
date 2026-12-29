import js from '@eslint/js'
import prettier from 'eslint-config-prettier'
import vue from 'eslint-plugin-vue'
import { defineConfig, globalIgnores } from 'eslint/config'
import globals from 'globals'

export default defineConfig([
    globalIgnores([
        '**/node_modules/',
        '**/dist/',
        '**/build/',
        '**/coverage/',
        'backend/uploads/'
    ]),

    js.configs.recommended,
    {
        rules: {
            // Unused function arguments and caught errors are allowed (e.g. Sequelize migrations).
            'no-unused-vars': ['error', { args: 'none', caughtErrors: 'none' }],
            'no-empty': ['error', { allowEmptyCatch: true }]
        }
    },

    {
        files: ['backend/**/*.js'],
        languageOptions: {
            sourceType: 'commonjs',
            globals: globals.node
        }
    },
    {
        files: ['backend/tests/**/*.js'],
        languageOptions: { globals: globals.jest }
    },

    {
        files: ['frontend/**/*.{js,vue}'],
        extends: [vue.configs['flat/essential']],
        languageOptions: { globals: globals.browser },
        rules: {
            // Dialogs and forms edit fields of a reactive form object passed as a prop.
            'vue/no-mutating-props': ['error', { shallowOnly: true }],
            'vue/multi-word-component-names': ['error', { ignores: ['Pagination'] }]
        }
    },

    // Keep last: turns off ESLint rules that conflict with Prettier.
    prettier
])
