#!/usr/bin/env python3
"""Inline layer boxes + music kick times into template.html -> index.html"""
import json, os
D = os.path.dirname(os.path.abspath(__file__))
meta = json.load(open(os.path.join(D, 'layers.json')))
kicks = json.load(open(os.path.join(D, 'beats.json')))['kicks']
s = open(os.path.join(D, 'template.html')).read()
s = s.replace('__META__', json.dumps(meta)).replace('__KICKS__', json.dumps([round(k, 3) for k in kicks]))
open(os.path.join(D, 'index.html'), 'w').write(s)
print('ok')
