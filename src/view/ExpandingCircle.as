package view 
{
    import flash.display.LineScaleMode;    
    
    import com.greensock.easing.Quad;    
    
    import flash.events.Event;    
    
    import com.greensock.TweenLite;    
    
    import flash.display.Shape;
    
    /**
     * @author Alastair Dant
     */
    public class ExpandingCircle extends Shape 
    {
        public function ExpandingCircle()
        {
        }
        public function start(color:uint, startRadius:Number, endRadius:Number, duration:Number, endX:Number, endY:Number): void
        {
        	var scaleUp:Number = endRadius / startRadius;
        	
        	with(graphics)
        	{
        		lineStyle(1, color, 1, false, LineScaleMode.NONE);
                drawCircle(0, 0, startRadius);
                //moveTo(startRadius, 0);
                //for(var i: Number = 0; i <= 12; ++i){
                //	lineTo(startRadius*Math.cos(i*Math.PI*2/12), startRadius*Math.sin(i*Math.PI*2/12));
                //}
        	}
        	
        	alpha = 0.3;
        	
            TweenLite.to(this, duration, { alpha:1, scaleX: scaleUp, scaleY: scaleUp, x: endX, y: endY, ease: Quad.easeIn, onComplete: notifyComplete });
        }
        
        private function notifyComplete() : void
        {
        	dispatchEvent(new Event(Event.COMPLETE));
        }
        
        public function fadeOut(scaleUp: Number, duration: Number): void
        {
        	var endScale: Number = scaleX*scaleUp
        	TweenLite.to(this, duration, { alpha:0, scaleX: endScale, scaleY: endScale, ease: Quad.easeOut, onComplete: notifyComplete});
        }
    }
}
