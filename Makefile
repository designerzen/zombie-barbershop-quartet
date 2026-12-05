# only get non-symlinked sub directories

AIR := /Applications/airsdk
FLEX := /Applications/flex_sdk_3.2
AMXMLC := ${FLEX}/bin/amxmlc
MXMLC := ${FLEX}/bin/mxmlc
ADL := ${AIR}/bin/adl
LOCALE := en_US
FXSIZE := -default-size 1024 768
FXFRAMERATE := -default-frame-rate 31
FXBGCOLOR := -default-background-color 0x000000
FXLIB := -library-path+=${FLEX}/frameworks/locale/${LOCALE} -library-path+=${FLEX}/frameworks/libs/ -library-path+=${FLEX}/frameworks/libs/air
FXSRC := -source-path+=${FLEX}/frameworks/locale/${LOCALE}
FXLOCALE := -locale=${LOCALE}
FXOTHER := -verbose-stacktraces -debug=false -use-network=true -frame start Main

FXFLAGS := ${FXSIZE} ${FXFRAMERATE} ${FXBGCOLOR} ${FXOTHER} ${FXLIB} ${FXSRC} ${FXLOCALE}


PROGNAME := zombies
PROGLIB := ./libs/
PROGSRC := ./src/
PROGSRCEXT := ./ext/
PROGBUILD := ./deploy/
PROGAPP := ${PROGBUILD}/BASF-app.xml
PROGMAIN := ${PROGSRC}/Main.as
#PROGMAIN := ${PROGSRC}/Main.mxml
PROGOUTPUT := ${PROGBUILD}/app.swf
PROGFLAGS := -library-path+=${PROGLIB} -source-path+=${PROGSRC} -source-path+=${PROGSRCEXT} -output ${PROGOUTPUT}

DEPLOY := uptime;cp -rf ${PROGBUILD} ~/Sites/zombie

default: all

.PHONY: all flash install

all: flash install

install: 
	${DEPLOY}

flash:
	${AMXMLC} ${FXFLAGS} ${PROGFLAGS} ${PROGMAIN}
