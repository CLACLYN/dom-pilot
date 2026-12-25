#!/usr/bin/env python3
"""Składa skrót iOS dla dziadków. Użycie: python3 tools/skrot.py wynik.shortcut [--proba ADRES STRONA]
Potem podpisz: shortcuts sign -m anyone -i wynik.shortcut -o DomPilot.shortcut
Próba dostaje zdania z wejścia, po jednym w wierszu, a odpowiedzi wysyła na udawany telewizor pod /mowi.
Adres i klucz telewizora wpisuje właściciel przy dodawaniu skrótu. Nie ma ich w tym pliku."""
import plistlib, sys, uuid

HOME = 'https://claclyn.github.io/dom-pilot/skrot.html'
A = 'is.workflow.actions.'
actions = []
OBJ = '\ufffc'

def add(name, **params):
    uid = str(uuid.uuid5(uuid.NAMESPACE_URL, f'dompilot/{len(actions)}')).upper()
    actions.append({'WFWorkflowActionIdentifier': A + name, 'WFWorkflowActionParameters': {'UUID': uid, **params}})
    return uid

def out(uid, name='Wynik', **more):
    return {'Type': 'ActionOutput', 'OutputUUID': uid, 'OutputName': name, **more}

def var(name):
    return {'Type': 'Variable', 'VariableName': name}

def ref(token):
    return {'Value': token, 'WFSerializationType': 'WFTextTokenAttachment'}

def text(*parts):
    s, at = '', {}
    for p in parts:
        if isinstance(p, str):
            s += p
        else:
            at['{%d, 1}' % len(s)] = p
            s += OBJ
    return {'Value': {'string': s, 'attachmentsByRange': at}, 'WFSerializationType': 'WFTextTokenString'}

def table(pairs):
    return {'Value': {'WFDictionaryFieldValueItems': [{'WFItemType': 0, 'WFKey': text(k), 'WFValue': text(*v)} for k, v in pairs]},
            'WFSerializationType': 'WFDictionaryFieldValue'}

def value(key, source):
    return add('getvalueforkey', WFGetDictionaryValueType='Value', WFDictionaryKey=key, WFInput=ref(source))

def main(path, trial=None):
    page = trial[1] if trial else HOME
    ip = add('gettext', WFTextActionText=trial[0] if trial else '')
    add('setvariable', WFVariableName='Telewizor', WFInput=ref(out(ip)))
    psk = add('gettext', WFTextActionText='proba' if trial else '')
    add('setvariable', WFVariableName='Klucz', WFInput=ref(out(psk)))
    ask_power = add('gettext', WFTextActionText='{"method":"getPowerStatus","id":1,"version":"1.0","params":[]}')
    empty = add('gettext', WFTextActionText='')
    add('setvariable', WFVariableName='Pytanie', WFInput=ref(out(empty)))
    # Do czterech tur rozmowy, gdy pilot musi o coś dopytać.
    turns = 'D0000000-0000-4000-8000-000000000001'
    add('repeat.count', GroupingIdentifier=turns, WFControlFlowMode=0, WFRepeatCount=4)
    if trial:
        lines = add('text.split', text=text({'Type': 'ExtensionInput'}), WFTextSeparator='New Lines')
        heard = add('getitemfromlist', WFInput=ref(out(lines)), WFItemSpecifier='Item At Index', WFItemIndex=ref(var('Repeat Index')))
    else:
        heard = add('dictatetext', WFSpeechLanguage='pl-PL', WFDictateTextStopListening='After Pause')
    power = add('downloadurl', WFURL=text('http://', var('Telewizor'), '/sony/system'), WFHTTPMethod='POST', ShowHeaders=True,
                WFHTTPHeaders=table([('Content-Type', ['application/json'])]), WFHTTPBodyType='File', WFRequestVariable=ref(out(ask_power)))
    state = add('detect.text', WFInput=ref(out(power)))
    parts = [add('urlencode', WFEncodeMode='Encode', WFInput=text(x)) for x in (out(heard), out(state), var('Pytanie'))]
    url = add('url', WFURLActionURL=text(page + '#t=', out(parts[0]), '&p=', out(parts[1]), '&q=', out(parts[2])))
    web = add('getwebpagecontents', WFInput=text(out(url)))  # musi być tekstem, inaczej strona się nie wczytuje
    plain = add('detect.text', WFInput=ref(out(web)))
    decoded = add('urlencode', WFEncodeMode='Decode', WFInput=text(out(plain)))
    answer = add('detect.dictionary', WFInput=ref(out(decoded)))
    steps = value('steps', out(answer))
    each = 'D0000000-0000-4000-8000-000000000002'
    add('repeat.each', GroupingIdentifier=each, WFControlFlowMode=0, WFInput=ref(out(steps)))
    item = var('Repeat Item 2')
    path_, kind, body, wait = (value(k, item) for k in ('path', 'type', 'body', 'wait'))
    sent = add('gettext', WFTextActionText=text(out(body)))
    add('downloadurl', WFURL=text('http://', var('Telewizor'), '/sony/', out(path_)), WFHTTPMethod='POST', ShowHeaders=True,
        WFHTTPHeaders=table([('Content-Type', [out(kind)]), ('X-Auth-PSK', [var('Klucz')]),
                             ('SOAPACTION', ['"urn:schemas-sony-com:service:IRCC:1#X_SendIRCC"'])]),
        WFHTTPBodyType='File', WFRequestVariable=ref(out(sent)))
    add('delay', WFDelayTime=ref(out(wait)))
    add('repeat.each', GroupingIdentifier=each, WFControlFlowMode=2)
    say = value('say', out(answer))
    if trial:
        spoken = add('gettext', WFTextActionText=text(out(say)))
        add('downloadurl', WFURL=text('http://', var('Telewizor'), '/mowi'), WFHTTPMethod='POST', WFHTTPBodyType='File', WFRequestVariable=ref(out(spoken)))
    else:
        add('speaktext', WFText=text(out(say)), WFSpeakTextWait=True, WFSpeakTextLanguage='pl-PL')
    question = value('q', out(answer))
    add('setvariable', WFVariableName='Pytanie', WFInput=ref(out(question)))
    check = 'D0000000-0000-4000-8000-000000000003'
    add('conditional', GroupingIdentifier=check, WFControlFlowMode=0, WFCondition=101,
        WFInput={'Type': 'Variable', 'Variable': ref(out(question))})
    add('exit')
    add('conditional', GroupingIdentifier=check, WFControlFlowMode=2)
    add('repeat.count', GroupingIdentifier=turns, WFControlFlowMode=2)
    questions = [] if trial else [
        {'ActionIndex': 0, 'Category': 'Parameter', 'ParameterKey': 'WFTextActionText', 'DefaultValue': '', 'Text': 'Adres IP telewizora'},
        {'ActionIndex': 2, 'Category': 'Parameter', 'ParameterKey': 'WFTextActionText', 'DefaultValue': '', 'Text': 'Klucz PSK telewizora'}]
    with open(path, 'wb') as f:
        plistlib.dump({'WFWorkflowClientVersion': '2607.0.3', 'WFWorkflowMinimumClientVersion': 900, 'WFWorkflowMinimumClientVersionString': '900',
                       'WFWorkflowIcon': {'WFWorkflowIconStartColor': 431817727, 'WFWorkflowIconGlyphNumber': 59511}, 'WFWorkflowTypes': [],
                       'WFWorkflowInputContentItemClasses': ['WFStringContentItem', 'WFGenericFileContentItem'] if trial else [], 'WFWorkflowImportQuestions': questions, 'WFWorkflowActions': actions}, f, fmt=plistlib.FMT_BINARY)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[3:5] if '--proba' in sys.argv else None)
